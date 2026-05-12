import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Plus, Calendar, Clock, User, Sparkles, ChevronLeft, ChevronRight, Check, X, CheckCircle2, MessageCircle, Send, Share2, Copy, Link2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { format, addDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, parseISO, isSameDay, addWeeks, subWeeks, addMonths, subMonths } from "date-fns";
import { ptBR } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import type { Client, Service, Professional, Appointment } from "@shared/schema";

const statusOptions = [
  { value: "pending", label: "Pendente" },
  { value: "confirmed", label: "Confirmado" },
  { value: "cancelled", label: "Cancelado" },
  { value: "completed", label: "Finalizado" },
];

const statusConfig: Record<string, { label: string; color: string; dot: string }> = {
  pending: { label: "Pendente", color: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20", dot: "bg-yellow-400" },
  confirmed: { label: "Confirmado", color: "bg-primary/15 text-primary border-primary/20", dot: "bg-primary" },
  cancelled: { label: "Cancelado", color: "bg-red-500/15 text-red-400 border-red-500/20", dot: "bg-red-400" },
  completed: { label: "Finalizado", color: "bg-blue-500/15 text-blue-400 border-blue-500/20", dot: "bg-blue-400" },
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
      toast({ title: initial ? "Agendamento atualizado" : "Agendamento criado com sucesso" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Erro ao salvar agendamento", variant: "destructive" });
    },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }} className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Cliente *</Label>
        <Select value={form.clientId} onValueChange={(v) => setForm({ ...form, clientId: v })}>
          <SelectTrigger data-testid="select-apt-client" className="rounded-xl"><SelectValue placeholder="Selecionar cliente" /></SelectTrigger>
          <SelectContent>
            {clients?.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Serviço *</Label>
        <Select value={form.serviceId} onValueChange={(v) => setForm({ ...form, serviceId: v })}>
          <SelectTrigger data-testid="select-apt-service" className="rounded-xl"><SelectValue placeholder="Selecionar serviço" /></SelectTrigger>
          <SelectContent>
            {services?.map((s) => <SelectItem key={s.id} value={String(s.id)}>{s.name} — R$ {Number(s.price).toFixed(2)}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Profissional *</Label>
        <Select value={form.professionalId} onValueChange={(v) => setForm({ ...form, professionalId: v })}>
          <SelectTrigger data-testid="select-apt-professional" className="rounded-xl"><SelectValue placeholder="Selecionar profissional" /></SelectTrigger>
          <SelectContent>
            {professionals?.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Data *</Label>
          <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required data-testid="input-apt-date" className="rounded-xl" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Horário *</Label>
          <Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required data-testid="input-apt-time" className="rounded-xl" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</Label>
        <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
          <SelectTrigger data-testid="select-apt-status" className="rounded-xl"><SelectValue /></SelectTrigger>
          <SelectContent>
            {statusOptions.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Observações</Label>
        <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Informações adicionais..." data-testid="input-apt-notes" className="rounded-xl resize-none" rows={3} />
      </div>
      <Button type="submit" className="w-full rounded-xl" disabled={mutation.isPending} data-testid="button-save-apt">
        {mutation.isPending ? "Salvando..." : initial ? "Atualizar Agendamento" : "Criar Agendamento"}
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
  try { return format(parseISO(dateStr), "dd/MM/yyyy", { locale: ptBR }); }
  catch { return dateStr; }
}

function buildWhatsAppUrl(phone: string, clientName: string, serviceName: string, date: string, time: string) {
  const cleanPhone = phone.replace(/\D/g, "");
  const phoneWithCountry = cleanPhone.startsWith("55") ? cleanPhone : `55${cleanPhone}`;
  const msg = `Olá ${clientName}! 😊\n\nSeu agendamento no *ManiControl* está confirmado:\n\n📋 *Serviço:* ${serviceName}\n📅 *Data:* ${formatDateBR(date)}\n⏰ *Horário:* ${time}\n\nPor favor, confirme sua presença respondendo *SIM* ou *NÃO*.\n\nObrigada! 💅`;
  return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(msg)}`;
}

function WhatsAppButton({ apt }: { apt: AppointmentWithNames }) {
  if (!apt.clientPhone) return null;
  const url = buildWhatsAppUrl(apt.clientPhone, apt.clientName || "", apt.serviceName || "", apt.date, apt.time);
  return (
    <button
      className="w-8 h-8 rounded-lg flex items-center justify-center text-green-400 hover:bg-green-500/10 transition-colors"
      onClick={(e) => { e.stopPropagation(); window.open(url, "_blank"); }}
      data-testid={`button-whatsapp-${apt.id}`}
      title="Enviar WhatsApp"
    >
      <MessageCircle className="w-4 h-4" />
    </button>
  );
}

function StatusAction({ apt, status, icon: Icon, label, color }: { apt: AppointmentWithNames; status: string; icon: any; label: string; color: string }) {
  const { toast } = useToast();
  const mutation = useMutation({
    mutationFn: async () => { await apiRequest("PATCH", `/api/appointments/${apt.id}`, { status }); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({ title: `Status: ${label}` });
    },
  });
  return (
    <button
      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${color}`}
      onClick={(e) => { e.stopPropagation(); mutation.mutate(); }}
      disabled={mutation.isPending}
      data-testid={`button-status-${status}-${apt.id}`}
      title={label}
    >
      <Icon className="w-4 h-4" />
    </button>
  );
}

function AppointmentCard({ apt, onEdit }: { apt: AppointmentWithNames; onEdit: () => void }) {
  const st = statusConfig[apt.status] || statusConfig.pending;
  return (
    <Card
      className="p-4 hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer border-border/50 group"
      onClick={onEdit}
      data-testid={`card-apt-${apt.id}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Clock className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-foreground">{apt.time}</span>
              <span className="text-muted-foreground text-sm">—</span>
              <span className="font-medium text-foreground">{apt.clientName}</span>
              {apt.servicePrice && (
                <span className="text-xs font-bold text-primary ml-auto">R$ {Number(apt.servicePrice).toFixed(2)}</span>
              )}
            </div>
            <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground flex-wrap">
              <span className="flex items-center gap-1"><Sparkles className="w-3 h-3" /> {apt.serviceName}</span>
              <span>com {apt.professionalName}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <WhatsAppButton apt={apt} />
          {apt.status === "pending" && (
            <StatusAction apt={apt} status="confirmed" icon={Check} label="Confirmado" color="text-primary hover:bg-primary/10" />
          )}
          {(apt.status === "pending" || apt.status === "confirmed") && (
            <StatusAction apt={apt} status="cancelled" icon={X} label="Cancelado" color="text-red-400 hover:bg-red-500/10" />
          )}
          {apt.status === "confirmed" && (
            <StatusAction apt={apt} status="completed" icon={CheckCircle2} label="Finalizado" color="text-blue-400 hover:bg-blue-500/10" />
          )}
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${st.color}`}>{st.label}</span>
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
      <div className="flex items-center justify-between">
        <Button size="icon" variant="ghost" className="rounded-xl" onClick={() => setCurrentDate(subWeeks(currentDate, 1))} data-testid="button-prev-week">
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="text-sm font-semibold capitalize" data-testid="text-week-range">
          {format(weekStart, "d MMM", { locale: ptBR })} — {format(weekEnd, "d MMM yyyy", { locale: ptBR })}
        </span>
        <Button size="icon" variant="ghost" className="rounded-xl" onClick={() => setCurrentDate(addWeeks(currentDate, 1))} data-testid="button-next-week">
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        {days.map((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const dayApts = appointments.filter((a) => a.date === dateStr).sort((a, b) => a.time.localeCompare(b.time));
          const todayDay = isToday(day);
          return (
            <div
              key={dateStr}
              className={`rounded-xl border p-3 min-h-[130px] transition-colors ${todayDay ? "border-primary/40 bg-primary/5" : "border-border/50 bg-card"}`}
              data-testid={`day-cell-${dateStr}`}
            >
              <p className={`text-xs font-semibold mb-3 capitalize ${todayDay ? "text-primary" : "text-muted-foreground"}`}>
                {format(day, "EEE d", { locale: ptBR })}
              </p>
              <div className="space-y-1.5">
                {dayApts.map((apt) => {
                  const st = statusConfig[apt.status] || statusConfig.pending;
                  return (
                    <div
                      key={apt.id}
                      className="text-xs p-2 rounded-lg bg-primary/10 border border-primary/20 cursor-pointer hover:bg-primary/15 transition-colors"
                      onClick={() => onEdit(apt)}
                      data-testid={`week-apt-${apt.id}`}
                    >
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${st.dot}`} />
                        <span className="font-bold text-primary">{apt.time}</span>
                      </div>
                      <p className="truncate text-muted-foreground">{apt.clientName}</p>
                    </div>
                  );
                })}
                {dayApts.length === 0 && (
                  <p className="text-xs text-muted-foreground/30 text-center mt-4">—</p>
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
      <div className="flex items-center justify-between">
        <Button size="icon" variant="ghost" className="rounded-xl" onClick={() => setCurrentDate(subMonths(currentDate, 1))} data-testid="button-prev-month">
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="text-sm font-semibold capitalize" data-testid="text-month-label">
          {format(currentDate, "MMMM yyyy", { locale: ptBR })}
        </span>
        <Button size="icon" variant="ghost" className="rounded-xl" onClick={() => setCurrentDate(addMonths(currentDate, 1))} data-testid="button-next-month">
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
      <div className="rounded-xl border border-border/50 overflow-hidden">
        <div className="grid grid-cols-7">
          {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d) => (
            <div key={d} className="p-2.5 text-center text-xs font-semibold text-muted-foreground bg-muted/30 border-b border-border/50">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 border-l border-t border-border/50">
          {allDays.map((day) => {
            const dateStr = format(day, "yyyy-MM-dd");
            const dayApts = appointments.filter((a) => a.date === dateStr);
            const inMonth = isSameMonth(day, currentDate);
            const todayDay = isToday(day);
            return (
              <div
                key={dateStr}
                className={`min-h-[80px] p-1.5 border-r border-b border-border/50 bg-card transition-colors ${!inMonth ? "opacity-30" : ""} ${todayDay ? "bg-primary/5" : ""}`}
                data-testid={`month-cell-${dateStr}`}
              >
                <p className={`text-xs mb-1 font-medium ${todayDay ? "text-primary font-bold" : "text-muted-foreground"}`}>{format(day, "d")}</p>
                {dayApts.slice(0, 3).map((apt) => (
                  <div
                    key={apt.id}
                    className="text-[10px] leading-tight truncate px-1.5 py-0.5 rounded-md bg-primary/15 text-primary mb-0.5 cursor-pointer hover:bg-primary/25 transition-colors font-medium"
                    onClick={() => onEdit(apt)}
                  >
                    {apt.time} {apt.clientName}
                  </div>
                ))}
                {dayApts.length > 3 && (
                  <p className="text-[10px] text-muted-foreground pl-1">+{dayApts.length - 3}</p>
                )}
              </div>
            );
          })}
        </div>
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
      navigator.share({ title: "Agende seu horário", text: "Faça seu agendamento online:", url: bookingLink });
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
    serviceName: services?.find((s) => s.id === a.serviceId)?.name || "Serviço",
    professionalName: professionals?.find((p) => p.id === a.professionalId)?.name || "Profissional",
    servicePrice: services?.find((s) => s.id === a.serviceId)?.price || "0",
  })) || [], [appointments, clients, services, professionals]);

  const todayAppointments = enriched.filter((a) => a.date === dateFilter).sort((a, b) => a.time.localeCompare(b.time));
  const pendingReminders = todayAppointments.filter(a => a.clientPhone && (a.status === "pending" || a.status === "confirmed"));

  const handleEdit = (apt: AppointmentWithNames) => {
    setEditing(apt);
    setOpen(true);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-appointments-title">Agendamentos</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{appointments?.length || 0} no total</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" className="rounded-xl" onClick={shareBookingLink} data-testid="button-share-booking">
            <Share2 className="w-4 h-4 mr-2" /> Compartilhar link
          </Button>
          <Button variant="ghost" size="icon" className="rounded-xl" onClick={copyBookingLink} data-testid="button-copy-booking" title="Copiar link">
            <Copy className="w-4 h-4" />
          </Button>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(undefined); }}>
            <DialogTrigger asChild>
              <Button className="rounded-xl" data-testid="button-add-apt">
                <Plus className="w-4 h-4 mr-2" /> Novo Agendamento
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editing ? "Editar Agendamento" : "Novo Agendamento"}</DialogTitle>
              </DialogHeader>
              <AppointmentForm initial={editing} onSuccess={() => setOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Booking Link Banner */}
      {user && (
        <Card className="p-4 border-primary/20 bg-primary/5 border-border/50">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="w-8 h-8 rounded-xl bg-primary/15 flex items-center justify-center flex-shrink-0">
              <Link2 className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">Link de agendamento online</p>
              <p className="text-xs text-muted-foreground truncate mt-0.5">{bookingLink}</p>
            </div>
            <Button size="sm" variant="outline" className="rounded-xl flex-shrink-0" onClick={copyBookingLink}>
              <Copy className="w-3 h-3 mr-1.5" /> Copiar
            </Button>
          </div>
        </Card>
      )}

      <Tabs defaultValue="day">
        <TabsList className="rounded-xl">
          <TabsTrigger value="day" className="rounded-lg" data-testid="tab-day">Diário</TabsTrigger>
          <TabsTrigger value="week" className="rounded-lg" data-testid="tab-week">Semanal</TabsTrigger>
          <TabsTrigger value="month" className="rounded-lg" data-testid="tab-month">Mensal</TabsTrigger>
        </TabsList>

        <TabsContent value="day" className="space-y-4 pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="max-w-xs rounded-xl"
              data-testid="input-date-filter"
            />
            {pendingReminders.length > 0 && (
              <Button
                variant="outline"
                className="rounded-xl text-green-400 border-green-500/30 hover:bg-green-500/10"
                onClick={() => {
                  pendingReminders.forEach((apt, i) => {
                    setTimeout(() => {
                      const url = buildWhatsAppUrl(apt.clientPhone!, apt.clientName || "", apt.serviceName || "", apt.date, apt.time);
                      window.open(url, "_blank");
                    }, i * 1500);
                  });
                }}
                data-testid="button-send-all-reminders"
              >
                <Send className="w-4 h-4 mr-2" />
                Enviar lembretes ({pendingReminders.length})
              </Button>
            )}
          </div>

          {isLoading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
          ) : todayAppointments.length === 0 ? (
            <Card className="p-16 text-center border-border/50">
              <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-muted-foreground/40" />
              </div>
              <p className="font-medium text-foreground">Nenhum agendamento para esta data</p>
              <p className="text-sm text-muted-foreground mt-1">Crie um novo agendamento ou selecione outra data</p>
            </Card>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {todayAppointments.map((apt, i) => (
                  <motion.div
                    key={apt.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <AppointmentCard apt={apt} onEdit={() => handleEdit(apt)} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </TabsContent>

        <TabsContent value="week" className="pt-5">
          {isLoading ? (
            <div className="space-y-3">{[1, 2].map((i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}</div>
          ) : (
            <WeekView appointments={enriched} onEdit={handleEdit} />
          )}
        </TabsContent>

        <TabsContent value="month" className="pt-5">
          {isLoading ? (
            <Skeleton className="h-96 rounded-2xl" />
          ) : (
            <MonthView appointments={enriched} onEdit={handleEdit} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
