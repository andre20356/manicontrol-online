import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Clock, Calendar, User, Phone, CheckCircle2, ChevronLeft, Search, UserPlus, Mail } from "lucide-react";
import { format, addDays } from "date-fns";
import { ptBR } from "date-fns/locale";

interface PublicService {
  id: number;
  name: string;
  category: string;
  duration: number;
  price: string;
}

interface PublicProfessional {
  id: number;
  name: string;
}

interface BookedSlot {
  time: string;
  professionalId: number;
}

interface ClientInfo {
  id: number;
  name: string;
}

interface ClientAppointment {
  id: number;
  date: string;
  time: string;
  serviceName: string;
  professionalName: string;
  status: string;
}

const ALL_SLOTS = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  "17:00", "17:30", "18:00", "18:30", "19:00", "19:30",
];

function formatCpf(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

type BookingPhase = "cpf" | "register" | "myappointments" | "services" | "professionals" | "datetime" | "confirm";

export default function PublicBooking() {
  const [, params] = useRoute("/book/:userId");
  const userId = params?.userId;

  const [services, setServices] = useState<PublicService[]>([]);
  const [professionals, setProfessionals] = useState<PublicProfessional[]>([]);
  const [bookedSlots, setBookedSlots] = useState<BookedSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [phase, setPhase] = useState<BookingPhase>("cpf");
  const [cpf, setCpf] = useState("");
  const [lookingUp, setLookingUp] = useState(false);
  const [client, setClient] = useState<ClientInfo | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  const [clientAppointments, setClientAppointments] = useState<ClientAppointment[]>([]);

  const [regName, setRegName] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regBirthday, setRegBirthday] = useState("");
  const [registering, setRegistering] = useState(false);

  const [selectedService, setSelectedService] = useState<PublicService | null>(null);
  const [selectedProfessional, setSelectedProfessional] = useState<PublicProfessional | null>(null);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [selectedTime, setSelectedTime] = useState("");

  useEffect(() => {
    if (!userId) return;
    Promise.all([
      fetch(`/api/public/booking/${userId}/services`).then(r => r.json()),
      fetch(`/api/public/booking/${userId}/professionals`).then(r => r.json()),
    ]).then(([s, p]) => {
      setServices(s);
      setProfessionals(p);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [userId]);

  useEffect(() => {
    if (!userId || !selectedDate) return;
    fetch(`/api/public/booking/${userId}/slots?date=${selectedDate}`)
      .then(r => r.json())
      .then(setBookedSlots)
      .catch(() => {});
  }, [userId, selectedDate]);

  const availableSlots = ALL_SLOTS.filter(slot => {
    if (!selectedProfessional) return true;
    const isBooked = bookedSlots.some(b => b.time === slot && b.professionalId === selectedProfessional.id);
    if (isBooked) return false;
    const today = format(new Date(), "yyyy-MM-dd");
    if (selectedDate === today) {
      const now = new Date();
      const [h, m] = slot.split(":").map(Number);
      if (h < now.getHours() || (h === now.getHours() && m <= now.getMinutes())) return false;
    }
    return true;
  });

  const handleCpfLookup = async () => {
    const cleanCpf = cpf.replace(/\D/g, "");
    if (cleanCpf.length !== 11) {
      setError("CPF deve ter 11 digitos");
      return;
    }
    setLookingUp(true);
    setError("");
    try {
      const res = await fetch(`/api/public/booking/${userId}/lookup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cpf: cleanCpf }),
      });
      const data = await res.json();
      if (data.found) {
        setClient(data.client);
        if (data.blocked) {
          setBlocked(true);
          setPendingCount(data.pendingCount);
        } else {
          setClientAppointments(data.appointments || []);
          if (data.appointments && data.appointments.length > 0) {
            setPhase("myappointments");
          } else {
            setPhase("services");
          }
        }
      } else {
        setPhase("register");
      }
    } catch {
      setError("Erro ao buscar CPF. Tente novamente.");
    } finally {
      setLookingUp(false);
    }
  };

  const handleRegister = async () => {
    if (!regName.trim()) {
      setError("Preencha seu nome");
      return;
    }
    setRegistering(true);
    setError("");
    try {
      const res = await fetch(`/api/public/booking/${userId}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName.trim(),
          cpf: cpf.replace(/\D/g, ""),
          phone: regPhone.replace(/\D/g, "") || undefined,
          email: regEmail.trim() || undefined,
          birthday: regBirthday || undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Erro ao cadastrar");
      }
      const data = await res.json();
      setClient(data.client);
      setPhase("services");
    } catch (err: any) {
      setError(err.message || "Erro ao cadastrar. Tente novamente.");
    } finally {
      setRegistering(false);
    }
  };

  const handleSubmit = async () => {
    if (!client) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/public/booking/${userId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: client.id,
          serviceId: selectedService!.id,
          professionalId: selectedProfessional!.id,
          date: selectedDate,
          time: selectedTime,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Falha ao agendar");
      }
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Erro ao criar agendamento. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetAll = () => {
    setSuccess(false);
    setBlocked(false);
    setPendingCount(0);
    setPhase("cpf");
    setCpf("");
    setClient(null);
    setClientAppointments([]);
    setRegName("");
    setRegPhone("");
    setRegEmail("");
    setRegBirthday("");
    setSelectedService(null);
    setSelectedProfessional(null);
    setSelectedTime("");
    setError("");
  };

  const nextDays = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i));

  const stepNumber = phase === "cpf" ? 1 : phase === "register" ? 1 : phase === "myappointments" ? 2 : phase === "services" ? 2 : phase === "professionals" ? 3 : phase === "datetime" ? 4 : 5;
  const totalSteps = 5;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white dark:from-gray-950 dark:to-gray-900 flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  if (blocked) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8 text-amber-600 dark:text-amber-400" />
          </div>
          <h2 className="text-2xl font-serif font-bold" data-testid="text-booking-blocked">Agendamento Bloqueado</h2>
          <p className="text-sm text-muted-foreground">
            Ola, <strong>{client?.name}</strong>. Voce possui{" "}
            <strong>{pendingCount} {pendingCount === 1 ? "atendimento" : "atendimentos"}</strong>{" "}
            com pagamento pendente.
          </p>
          <p className="text-sm text-muted-foreground">
            Para realizar um novo agendamento, entre em contato com o salao para regularizar seus pagamentos.
          </p>
          <Button variant="outline" onClick={resetAll} className="w-full" data-testid="button-back-from-blocked">
            Voltar
          </Button>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl font-serif font-bold" data-testid="text-booking-success">Agendamento Confirmado!</h2>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p><strong>Cliente:</strong> {client?.name}</p>
            <p><strong>Servico:</strong> {selectedService?.name}</p>
            <p><strong>Profissional:</strong> {selectedProfessional?.name}</p>
            <p><strong>Data:</strong> {format(new Date(selectedDate + "T12:00:00"), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>
            <p><strong>Horario:</strong> {selectedTime}</p>
          </div>
          <p className="text-sm text-muted-foreground">Voce recebera uma confirmacao em breve.</p>
          <Button onClick={resetAll} className="w-full" data-testid="button-new-booking">
            Fazer outro agendamento
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white dark:from-gray-950 dark:to-gray-900">
      <div className="max-w-lg mx-auto p-4 py-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-serif font-bold" data-testid="text-booking-title">Agende seu Horario</h1>
          </div>
          <p className="text-sm text-muted-foreground">Identifique-se, escolha o servico e agende</p>
        </div>

        <div className="flex items-center justify-center gap-2" data-testid="booking-steps">
          {Array.from({ length: totalSteps }, (_, i) => i + 1).map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${stepNumber >= s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                {s}
              </div>
              {s < totalSteps && <div className={`w-6 h-0.5 ${stepNumber > s ? "bg-primary" : "bg-muted"}`} />}
            </div>
          ))}
        </div>

        {phase === "cpf" && (
          <div className="space-y-4" data-testid="step-cpf">
            <h2 className="text-lg font-semibold text-center">Digite seu CPF</h2>
            <p className="text-sm text-muted-foreground text-center">
              Se voce ja for cadastrada, seus dados serao carregados automaticamente. Caso contrario, faca seu cadastro rapidinho.
            </p>
            <div>
              <Label>CPF *</Label>
              <Input
                value={cpf}
                onChange={e => { setCpf(formatCpf(e.target.value)); setError(""); }}
                placeholder="000.000.000-00"
                maxLength={14}
                data-testid="input-cpf"
              />
            </div>
            {error && <p className="text-sm text-destructive" data-testid="text-cpf-error">{error}</p>}
            <Button
              className="w-full"
              onClick={handleCpfLookup}
              disabled={lookingUp || cpf.replace(/\D/g, "").length !== 11}
              data-testid="button-lookup-cpf"
            >
              {lookingUp ? (
                "Buscando..."
              ) : (
                <span className="flex items-center gap-2"><Search className="w-4 h-4" /> Continuar</span>
              )}
            </Button>
          </div>
        )}

        {phase === "register" && (
          <div className="space-y-4" data-testid="step-register">
            <div className="flex items-center gap-2">
              <Button size="icon" variant="ghost" onClick={() => { setPhase("cpf"); setError(""); }} data-testid="button-back-cpf">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-lg font-semibold">Cadastro de Cliente</h2>
            </div>
            <Card className="p-3 bg-muted/50">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <UserPlus className="w-4 h-4" />
                CPF nao encontrado. Preencha seus dados para se cadastrar.
              </p>
            </Card>
            <div className="space-y-3">
              <div>
                <Label>CPF</Label>
                <Input value={cpf} disabled data-testid="input-reg-cpf" />
              </div>
              <div>
                <Label>Nome completo *</Label>
                <Input
                  value={regName}
                  onChange={e => setRegName(e.target.value)}
                  placeholder="Digite seu nome completo"
                  data-testid="input-reg-name"
                />
              </div>
              <div>
                <Label>Telefone (WhatsApp)</Label>
                <Input
                  value={regPhone}
                  onChange={e => setRegPhone(formatPhone(e.target.value))}
                  placeholder="(11) 99999-9999"
                  data-testid="input-reg-phone"
                />
              </div>
              <div>
                <Label>E-mail</Label>
                <Input
                  value={regEmail}
                  onChange={e => setRegEmail(e.target.value)}
                  placeholder="seu@email.com"
                  type="email"
                  data-testid="input-reg-email"
                />
              </div>
              <div>
                <Label>Data de nascimento</Label>
                <Input
                  value={regBirthday}
                  onChange={e => setRegBirthday(e.target.value)}
                  type="date"
                  data-testid="input-reg-birthday"
                />
              </div>
            </div>
            {error && <p className="text-sm text-destructive" data-testid="text-reg-error">{error}</p>}
            <Button
              className="w-full"
              onClick={handleRegister}
              disabled={registering || !regName.trim()}
              data-testid="button-register"
            >
              {registering ? "Cadastrando..." : (
                <span className="flex items-center gap-2"><UserPlus className="w-4 h-4" /> Cadastrar e Continuar</span>
              )}
            </Button>
          </div>
        )}

        {phase === "myappointments" && (
          <div className="space-y-3" data-testid="step-myappointments">
            <div className="flex items-center gap-2">
              <Button size="icon" variant="ghost" onClick={() => { setPhase("cpf"); setCpf(""); setClient(null); setClientAppointments([]); setError(""); }} data-testid="button-back-from-appointments">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-lg font-semibold">Seus Agendamentos</h2>
            </div>
            <Card className="p-3 bg-muted/50">
              <p className="text-sm flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">Ola, <strong className="text-foreground">{client?.name}</strong></span>
              </p>
            </Card>
            <div className="space-y-2">
              {clientAppointments.map(apt => (
                <Card key={apt.id} className="p-4" data-testid={`card-appointment-${apt.id}`}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <p className="font-medium">{apt.serviceName}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <User className="w-3.5 h-3.5" /> {apt.professionalName}
                      </p>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {format(new Date(apt.date + "T12:00:00"), "dd/MM/yyyy", { locale: ptBR })} as {apt.time}
                      </p>
                    </div>
                    <Badge variant={apt.status === "confirmed" ? "default" : "secondary"}>
                      {apt.status === "confirmed" ? "Confirmado" : "Pendente"}
                    </Badge>
                  </div>
                </Card>
              ))}
            </div>
            <Button className="w-full" onClick={() => setPhase("services")} data-testid="button-new-booking-from-list">
              <span className="flex items-center gap-2"><Calendar className="w-4 h-4" /> Fazer novo agendamento</span>
            </Button>
          </div>
        )}

        {phase === "services" && (
          <div className="space-y-3" data-testid="step-services">
            <div className="flex items-center gap-2">
              <Button size="icon" variant="ghost" onClick={() => { if (clientAppointments.length > 0) { setPhase("myappointments"); } else { setPhase("cpf"); setCpf(""); setClient(null); setError(""); } }} data-testid="button-back-step0">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-lg font-semibold">Escolha o servico</h2>
            </div>
            <Card className="p-3 bg-muted/50">
              <p className="text-sm flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                <span className="text-muted-foreground">Ola, <strong className="text-foreground">{client?.name}</strong></span>
              </p>
            </Card>
            {services.length === 0 ? (
              <Card className="p-6 text-center text-muted-foreground">Nenhum servico disponivel</Card>
            ) : (
              <div className="space-y-2">
                {services.map(service => (
                  <Card
                    key={service.id}
                    className={`p-4 cursor-pointer hover-elevate ${selectedService?.id === service.id ? "ring-2 ring-primary" : ""}`}
                    onClick={() => { setSelectedService(service); setPhase("professionals"); }}
                    data-testid={`card-service-${service.id}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-medium">{service.name}</p>
                        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {service.duration} min</span>
                          <Badge variant="secondary">{service.category}</Badge>
                        </div>
                      </div>
                      <p className="text-lg font-bold text-primary">R$ {Number(service.price).toFixed(2)}</p>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {phase === "professionals" && (
          <div className="space-y-3" data-testid="step-professionals">
            <div className="flex items-center gap-2">
              <Button size="icon" variant="ghost" onClick={() => setPhase("services")} data-testid="button-back-step1">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-lg font-semibold">Escolha o profissional</h2>
            </div>
            <Card className="p-3 bg-muted/50">
              <p className="text-sm"><strong>Servico:</strong> {selectedService?.name} - R$ {Number(selectedService?.price).toFixed(2)}</p>
            </Card>
            {professionals.length === 0 ? (
              <Card className="p-6 text-center text-muted-foreground">Nenhum profissional disponivel</Card>
            ) : (
              <div className="space-y-2">
                {professionals.map(prof => (
                  <Card
                    key={prof.id}
                    className={`p-4 cursor-pointer hover-elevate ${selectedProfessional?.id === prof.id ? "ring-2 ring-primary" : ""}`}
                    onClick={() => { setSelectedProfessional(prof); setPhase("datetime"); }}
                    data-testid={`card-prof-${prof.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <p className="font-medium">{prof.name}</p>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {phase === "datetime" && (
          <div className="space-y-3" data-testid="step-datetime">
            <div className="flex items-center gap-2">
              <Button size="icon" variant="ghost" onClick={() => setPhase("professionals")} data-testid="button-back-step2">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-lg font-semibold">Escolha a data e horario</h2>
            </div>
            <Card className="p-3 bg-muted/50">
              <p className="text-sm"><strong>{selectedService?.name}</strong> com <strong>{selectedProfessional?.name}</strong></p>
            </Card>

            <div>
              <Label className="text-sm font-medium mb-2 block">Data</Label>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {nextDays.map(day => {
                  const dateStr = format(day, "yyyy-MM-dd");
                  const isSelected = selectedDate === dateStr;
                  const dayOfWeek = format(day, "EEE", { locale: ptBR });
                  const dayNum = format(day, "dd");
                  const monthStr = format(day, "MMM", { locale: ptBR });
                  return (
                    <button
                      key={dateStr}
                      onClick={() => { setSelectedDate(dateStr); setSelectedTime(""); }}
                      className={`flex flex-col items-center px-3 py-2 rounded-md min-w-[60px] text-sm border transition-colors ${isSelected ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover-elevate"}`}
                      data-testid={`button-date-${dateStr}`}
                    >
                      <span className="text-xs capitalize">{dayOfWeek}</span>
                      <span className="text-lg font-bold">{dayNum}</span>
                      <span className="text-xs capitalize">{monthStr}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium mb-2 block">Horario disponivel</Label>
              {availableSlots.length === 0 ? (
                <Card className="p-4 text-center text-muted-foreground text-sm">Nenhum horario disponivel para esta data</Card>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {availableSlots.map(slot => (
                    <button
                      key={slot}
                      onClick={() => setSelectedTime(slot)}
                      className={`px-3 py-2 rounded-md text-sm font-medium border transition-colors ${selectedTime === slot ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover-elevate"}`}
                      data-testid={`button-slot-${slot}`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {selectedTime && (
              <Button className="w-full" onClick={() => setPhase("confirm")} data-testid="button-continue-step4">
                Continuar
              </Button>
            )}
          </div>
        )}

        {phase === "confirm" && (
          <div className="space-y-4" data-testid="step-confirm">
            <div className="flex items-center gap-2">
              <Button size="icon" variant="ghost" onClick={() => setPhase("datetime")} data-testid="button-back-step3">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-lg font-semibold">Confirmacao</h2>
            </div>

            <Card className="p-4 space-y-2 bg-muted/50">
              <p className="text-sm font-medium">Resumo do agendamento:</p>
              <div className="text-sm space-y-1 text-muted-foreground">
                <p className="flex items-center gap-2"><User className="w-3.5 h-3.5" /> {client?.name}</p>
                <p className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5" /> {selectedService?.name} - R$ {Number(selectedService?.price).toFixed(2)}</p>
                <p className="flex items-center gap-2"><User className="w-3.5 h-3.5" /> {selectedProfessional?.name}</p>
                <p className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> {format(new Date(selectedDate + "T12:00:00"), "dd 'de' MMMM", { locale: ptBR })}</p>
                <p className="flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> {selectedTime}</p>
              </div>
            </Card>

            {error && <p className="text-sm text-destructive" data-testid="text-booking-error">{error}</p>}

            <Button className="w-full" onClick={handleSubmit} disabled={submitting} data-testid="button-confirm-booking">
              {submitting ? "Agendando..." : "Confirmar Agendamento"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
