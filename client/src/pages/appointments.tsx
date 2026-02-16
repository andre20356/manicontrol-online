import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Plus, Calendar, Clock, User, Sparkles } from "lucide-react";
import { format } from "date-fns";
import type { Client, Service, Professional, Appointment } from "@shared/schema";

const statusOptions = [
  { value: "pending", label: "Pendente" },
  { value: "confirmed", label: "Confirmado" },
  { value: "cancelled", label: "Cancelado" },
  { value: "completed", label: "Finalizado" },
];

const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Pendente", variant: "outline" },
  confirmed: { label: "Confirmado", variant: "default" },
  cancelled: { label: "Cancelado", variant: "destructive" },
  completed: { label: "Finalizado", variant: "secondary" },
};

function AppointmentForm({ onSuccess, initial }: { onSuccess: () => void; initial?: Appointment }) {
  const { toast } = useToast();
  const { data: clients } = useQuery<Client[]>({ queryKey: ["/api/clients"] });
  const { data: services } = useQuery<Service[]>({ queryKey: ["/api/services"] });
  const { data: professionals } = useQuery<Professional[]>({ queryKey: ["/api/professionals"] });

  const [form, setForm] = useState({
    clientId: initial?.clientId ? String(initial.clientId) : "",
    serviceId: initial?.serviceId ? String(initial.serviceId) : "",
    professionalId: initial?.professionalId ? String(initial.professionalId) : "",
    date: initial?.date || format(new Date(), "yyyy-MM-dd"),
    time: initial?.time || "09:00",
    status: initial?.status || "pending",
    notes: initial?.notes || "",
  });

  const mutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const payload = { ...data, clientId: Number(data.clientId), serviceId: Number(data.serviceId), professionalId: Number(data.professionalId) };
      if (initial) {
        await apiRequest("PATCH", `/api/appointments/${initial.id}`, payload);
      } else {
        await apiRequest("POST", "/api/appointments", payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({ title: initial ? "Agendamento atualizado" : "Agendamento criado" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Erro ao salvar agendamento", variant: "destructive" });
    },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }} className="space-y-4">
      <div>
        <Label>Cliente *</Label>
        <Select value={form.clientId} onValueChange={(v) => setForm({ ...form, clientId: v })}>
          <SelectTrigger data-testid="select-apt-client"><SelectValue placeholder="Selecionar cliente" /></SelectTrigger>
          <SelectContent>
            {clients?.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Servico *</Label>
        <Select value={form.serviceId} onValueChange={(v) => setForm({ ...form, serviceId: v })}>
          <SelectTrigger data-testid="select-apt-service"><SelectValue placeholder="Selecionar servico" /></SelectTrigger>
          <SelectContent>
            {services?.map((s) => <SelectItem key={s.id} value={String(s.id)}>{s.name} - R$ {Number(s.price).toFixed(2)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Profissional *</Label>
        <Select value={form.professionalId} onValueChange={(v) => setForm({ ...form, professionalId: v })}>
          <SelectTrigger data-testid="select-apt-professional"><SelectValue placeholder="Selecionar profissional" /></SelectTrigger>
          <SelectContent>
            {professionals?.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Data *</Label>
          <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required data-testid="input-apt-date" />
        </div>
        <div>
          <Label>Horario *</Label>
          <Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required data-testid="input-apt-time" />
        </div>
      </div>
      <div>
        <Label>Status</Label>
        <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
          <SelectTrigger data-testid="select-apt-status"><SelectValue /></SelectTrigger>
          <SelectContent>
            {statusOptions.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Observacoes</Label>
        <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} data-testid="input-apt-notes" />
      </div>
      <Button type="submit" className="w-full" disabled={mutation.isPending} data-testid="button-save-apt">
        {mutation.isPending ? "Salvando..." : initial ? "Atualizar" : "Agendar"}
      </Button>
    </form>
  );
}

interface AppointmentWithNames extends Appointment {
  clientName?: string;
  serviceName?: string;
  professionalName?: string;
  servicePrice?: string;
}

export default function Appointments() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Appointment | undefined>();
  const [dateFilter, setDateFilter] = useState(format(new Date(), "yyyy-MM-dd"));

  const { data: appointments, isLoading } = useQuery<AppointmentWithNames[]>({ queryKey: ["/api/appointments"] });
  const { data: clients } = useQuery<Client[]>({ queryKey: ["/api/clients"] });
  const { data: services } = useQuery<Service[]>({ queryKey: ["/api/services"] });
  const { data: professionals } = useQuery<Professional[]>({ queryKey: ["/api/professionals"] });

  const enriched = appointments?.map((a) => ({
    ...a,
    clientName: clients?.find((c) => c.id === a.clientId)?.name || "Cliente",
    serviceName: services?.find((s) => s.id === a.serviceId)?.name || "Servico",
    professionalName: professionals?.find((p) => p.id === a.professionalId)?.name || "Profissional",
    servicePrice: services?.find((s) => s.id === a.serviceId)?.price || "0",
  })) || [];

  const todayAppointments = enriched.filter((a) => a.date === dateFilter).sort((a, b) => a.time.localeCompare(b.time));
  const allAppointments = enriched.sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight" data-testid="text-appointments-title">Agendamentos</h1>
          <p className="text-sm text-muted-foreground">{appointments?.length || 0} total</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(undefined); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-apt"><Plus className="w-4 h-4 mr-2" /> Novo agendamento</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Editar agendamento" : "Novo agendamento"}</DialogTitle>
            </DialogHeader>
            <AppointmentForm initial={editing} onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="day">
        <TabsList>
          <TabsTrigger value="day" data-testid="tab-day">Por dia</TabsTrigger>
          <TabsTrigger value="all" data-testid="tab-all">Todos</TabsTrigger>
        </TabsList>

        <TabsContent value="day" className="space-y-4">
          <Input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="max-w-xs" data-testid="input-date-filter" />
          {isLoading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-md" />)}</div>
          ) : todayAppointments.length === 0 ? (
            <Card className="p-12 text-center">
              <Calendar className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Nenhum agendamento para esta data</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {todayAppointments.map((apt) => (
                <AppointmentCard key={apt.id} apt={apt} onEdit={() => { setEditing(apt); setOpen(true); }} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-3">
          {isLoading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-md" />)}</div>
          ) : allAppointments.length === 0 ? (
            <Card className="p-12 text-center">
              <Calendar className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Nenhum agendamento encontrado</p>
            </Card>
          ) : (
            allAppointments.map((apt) => (
              <AppointmentCard key={apt.id} apt={apt} onEdit={() => { setEditing(apt); setOpen(true); }} />
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AppointmentCard({ apt, onEdit }: { apt: AppointmentWithNames; onEdit: () => void }) {
  const st = statusMap[apt.status] || statusMap.pending;
  return (
    <Card className="p-4 hover-elevate cursor-pointer" onClick={onEdit} data-testid={`card-apt-${apt.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="font-medium">{apt.time}</span>
            <span className="text-muted-foreground">-</span>
            <span className="text-sm">{apt.date}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {apt.clientName}</span>
            <span className="flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> {apt.serviceName}</span>
            <span>com {apt.professionalName}</span>
          </div>
        </div>
        <Badge variant={st.variant}>{st.label}</Badge>
      </div>
    </Card>
  );
}
