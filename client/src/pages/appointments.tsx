import { useState, useMemo } from "react";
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
import { Plus, Calendar, Clock, User, Sparkles, ChevronLeft, ChevronRight, Check, X, CheckCircle2, MessageCircle, Send, Share2, Copy } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { format, addDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, parseISO, isSameDay, addWeeks, subWeeks, addMonths, subMonths } from "date-fns";
import { ptBR } from "date-fns/locale";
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
  clientPhone?: string;
  serviceName?: string;
  professionalName?: string;
  servicePrice?: string;
}

function formatDateBR(dateStr: string) {
  try {
    return format(parseISO(dateStr), "dd/MM/yyyy", { locale: ptBR });
  } catch {
    return dateStr;
  }
}

function buildWhatsAppUrl(phone: string, clientName: string, serviceName: string, date: string, time: string) {
  const cleanPhone = phone.replace(/\D/g, "");
  const phoneWithCountry = cleanPhone.startsWith("55") ? cleanPhone : `55${cleanPhone}`;
  const msg = `Ola ${clientName}! 😊\n\nSeu agendamento no *ManiControl* esta confirmado:\n\n📋 *Servico:* ${serviceName}\n📅 *Data:* ${formatDateBR(date)}\n⏰ *Horario:* ${time}\n\nPor favor, confirme sua presenca respondendo *SIM* ou *NAO*.\n\nObrigada! 💅`;
  return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(msg)}`;
}

function WhatsAppButton({ apt }: { apt: AppointmentWithNames }) {
  if (!apt.clientPhone) return null;
  const url = buildWhatsAppUrl(apt.clientPhone, apt.clientName || "", apt.serviceName || "", apt.date, apt.time);
  return (
    <Button
      size="icon"
      variant="ghost"
      className="text-green-600 dark:text-green-400"
      onClick={(e) => { e.stopPropagation(); window.open(url, "_blank"); }}
      data-testid={`button-whatsapp-${apt.id}`}
    >
      <MessageCircle className="w-4 h-4" />
    </Button>
  );
}

function StatusAction({ apt, status, icon: Icon, label }: { apt: AppointmentWithNames; status: string; icon: any; label: string }) {
  const { toast } = useToast();
  const mutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", `/api/appointments/${apt.id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({ title: `Agendamento ${label.toLowerCase()}` });
    },
  });
  return (
    <Button size="icon" variant="ghost" onClick={(e) => { e.stopPropagation(); mutation.mutate(); }} disabled={mutation.isPending} data-testid={`button-status-${status}-${apt.id}`}>
      <Icon className="w-4 h-4" />
    </Button>
  );
}

function AppointmentCard({ apt, onEdit }: { apt: AppointmentWithNames; onEdit: () => void }) {
  const st = statusMap[apt.status] || statusMap.pending;
  return (
    <Card className="p-4 hover-elevate cursor-pointer" onClick={onEdit} data-testid={`card-apt-${apt.id}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="font-medium">{apt.time}</span>
            <span className="text-muted-foreground">-</span>
            <span className="text-sm">{apt.date}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {apt.clientName}</span>
            <span className="flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> {apt.serviceName}</span>
            <span>com {apt.professionalName}</span>
          </div>
          {apt.servicePrice && (
            <span className="text-xs text-muted-foreground">R$ {Number(apt.servicePrice).toFixed(2)}</span>
          )}
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <WhatsAppButton apt={apt} />
          {apt.status === "pending" && (
            <StatusAction apt={apt} status="confirmed" icon={Check} label="Confirmado" />
          )}
          {(apt.status === "pending" || apt.status === "confirmed") && (
            <StatusAction apt={apt} status="cancelled" icon={X} label="Cancelado" />
          )}
          {apt.status === "confirmed" && (
            <StatusAction apt={apt} status="completed" icon={CheckCircle2} label="Finalizado" />
          )}
          <Badge variant={st.variant}>{st.label}</Badge>
        </div>
      </div>
    </Card>
  );
}

function WeekView({ appointments, onEdit }: { appointments: AppointmentWithNames[]; onEdit: (a: AppointmentWithNames) => void }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Button size="icon" variant="ghost" onClick={() => setCurrentDate(subWeeks(currentDate, 1))} data-testid="button-prev-week">
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="text-sm font-medium" data-testid="text-week-range">
          {format(weekStart, "d MMM", { locale: ptBR })} - {format(weekEnd, "d MMM yyyy", { locale: ptBR })}
        </span>
        <Button size="icon" variant="ghost" onClick={() => setCurrentDate(addWeeks(currentDate, 1))} data-testid="button-next-week">
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        {days.map((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const dayApts = appointments.filter((a) => a.date === dateStr).sort((a, b) => a.time.localeCompare(b.time));
          const today = isToday(day);
          return (
            <div key={dateStr} className={`rounded-md border p-3 min-h-[120px] ${today ? "border-primary bg-primary/5" : "border-border"}`} data-testid={`day-cell-${dateStr}`}>
              <p className={`text-xs font-medium mb-2 ${today ? "text-primary" : "text-muted-foreground"}`}>
                {format(day, "EEE d", { locale: ptBR })}
              </p>
              <div className="space-y-1.5">
                {dayApts.map((apt) => {
                  const st = statusMap[apt.status] || statusMap.pending;
                  return (
                    <div key={apt.id} className="text-xs p-1.5 rounded-md bg-muted/50 cursor-pointer hover-elevate" onClick={() => onEdit(apt)} data-testid={`week-apt-${apt.id}`}>
                      <span className="font-medium">{apt.time}</span>
                      <p className="truncate text-muted-foreground">{apt.clientName}</p>
                    </div>
                  );
                })}
                {dayApts.length === 0 && (
                  <p className="text-xs text-muted-foreground/50">-</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MonthView({ appointments, onEdit }: { appointments: AppointmentWithNames[]; onEdit: (a: AppointmentWithNames) => void }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const allDays = eachDayOfInterval({ start: calStart, end: calEnd });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Button size="icon" variant="ghost" onClick={() => setCurrentDate(subMonths(currentDate, 1))} data-testid="button-prev-month">
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="text-sm font-medium capitalize" data-testid="text-month-label">
          {format(currentDate, "MMMM yyyy", { locale: ptBR })}
        </span>
        <Button size="icon" variant="ghost" onClick={() => setCurrentDate(addMonths(currentDate, 1))} data-testid="button-next-month">
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-px bg-border rounded-md overflow-visible">
        {["Seg", "Ter", "Qua", "Qui", "Sex", "Sab", "Dom"].map((d) => (
          <div key={d} className="p-2 text-center text-xs font-medium text-muted-foreground bg-card">{d}</div>
        ))}
        {allDays.map((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const dayApts = appointments.filter((a) => a.date === dateStr);
          const inMonth = isSameMonth(day, currentDate);
          const today = isToday(day);
          return (
            <div key={dateStr} className={`min-h-[80px] p-1.5 bg-card ${!inMonth ? "opacity-40" : ""} ${today ? "ring-1 ring-primary ring-inset" : ""}`} data-testid={`month-cell-${dateStr}`}>
              <p className={`text-xs mb-1 ${today ? "text-primary font-bold" : ""}`}>{format(day, "d")}</p>
              {dayApts.slice(0, 3).map((apt) => (
                <div key={apt.id} className="text-[10px] leading-tight truncate px-1 py-0.5 rounded-sm bg-primary/10 text-primary mb-0.5 cursor-pointer" onClick={() => onEdit(apt)}>
                  {apt.time} {apt.clientName}
                </div>
              ))}
              {dayApts.length > 3 && (
                <p className="text-[10px] text-muted-foreground pl-1">+{dayApts.length - 3} mais</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Appointments() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Appointment | undefined>();
  const [dateFilter, setDateFilter] = useState(format(new Date(), "yyyy-MM-dd"));

  const bookingLink = user ? `${window.location.origin}/book/${user.id}` : "";

  const copyBookingLink = () => {
    navigator.clipboard.writeText(bookingLink).then(() => {
      toast({ title: "Link copiado!", description: "Compartilhe com suas clientes" });
    });
  };

  const shareBookingLink = () => {
    if (navigator.share) {
      navigator.share({ title: "Agende seu horario", text: "Faca seu agendamento online:", url: bookingLink });
    } else {
      copyBookingLink();
    }
  };

  const { data: appointments, isLoading } = useQuery<AppointmentWithNames[]>({ queryKey: ["/api/appointments"] });
  const { data: clients } = useQuery<Client[]>({ queryKey: ["/api/clients"] });
  const { data: services } = useQuery<Service[]>({ queryKey: ["/api/services"] });
  const { data: professionals } = useQuery<Professional[]>({ queryKey: ["/api/professionals"] });

  const enriched = useMemo(() => appointments?.map((a) => ({
    ...a,
    clientName: clients?.find((c) => c.id === a.clientId)?.name || "Cliente",
    clientPhone: clients?.find((c) => c.id === a.clientId)?.phone || undefined,
    serviceName: services?.find((s) => s.id === a.serviceId)?.name || "Servico",
    professionalName: professionals?.find((p) => p.id === a.professionalId)?.name || "Profissional",
    servicePrice: services?.find((s) => s.id === a.serviceId)?.price || "0",
  })) || [], [appointments, clients, services, professionals]);

  const todayAppointments = enriched.filter((a) => a.date === dateFilter).sort((a, b) => a.time.localeCompare(b.time));

  const handleEdit = (apt: AppointmentWithNames) => {
    setEditing(apt);
    setOpen(true);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight" data-testid="text-appointments-title">Agendamentos</h1>
          <p className="text-sm text-muted-foreground">{appointments?.length || 0} total</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={shareBookingLink} data-testid="button-share-booking">
            <Share2 className="w-4 h-4 mr-2" /> Compartilhar link
          </Button>
          <Button variant="ghost" size="icon" onClick={copyBookingLink} data-testid="button-copy-booking">
            <Copy className="w-4 h-4" />
          </Button>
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
      </div>

      <Tabs defaultValue="day">
        <TabsList>
          <TabsTrigger value="day" data-testid="tab-day">Diario</TabsTrigger>
          <TabsTrigger value="week" data-testid="tab-week">Semanal</TabsTrigger>
          <TabsTrigger value="month" data-testid="tab-month">Mensal</TabsTrigger>
        </TabsList>

        <TabsContent value="day" className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <Input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="max-w-xs" data-testid="input-date-filter" />
            {todayAppointments.filter(a => a.clientPhone && (a.status === "pending" || a.status === "confirmed")).length > 0 && (
              <Button
                variant="outline"
                className="text-green-600 dark:text-green-400 border-green-300 dark:border-green-700"
                onClick={() => {
                  const pending = todayAppointments.filter(a => a.clientPhone && (a.status === "pending" || a.status === "confirmed"));
                  pending.forEach((apt, i) => {
                    setTimeout(() => {
                      const url = buildWhatsAppUrl(apt.clientPhone!, apt.clientName || "", apt.serviceName || "", apt.date, apt.time);
                      window.open(url, "_blank");
                    }, i * 1500);
                  });
                }}
                data-testid="button-send-all-reminders"
              >
                <Send className="w-4 h-4 mr-2" />
                Enviar lembretes ({todayAppointments.filter(a => a.clientPhone && (a.status === "pending" || a.status === "confirmed")).length})
              </Button>
            )}
          </div>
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
                <AppointmentCard key={apt.id} apt={apt} onEdit={() => handleEdit(apt)} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="week" className="pt-4">
          {isLoading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-md" />)}</div>
          ) : (
            <WeekView appointments={enriched} onEdit={handleEdit} />
          )}
        </TabsContent>

        <TabsContent value="month" className="pt-4">
          {isLoading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-md" />)}</div>
          ) : (
            <MonthView appointments={enriched} onEdit={handleEdit} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
