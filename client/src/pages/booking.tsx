import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Clock, Calendar, User, Phone, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { format, addDays, isBefore, startOfDay } from "date-fns";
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

const ALL_SLOTS = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30",
  "11:00", "11:30", "12:00", "12:30", "13:00", "13:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
  "17:00", "17:30", "18:00", "18:30", "19:00", "19:30",
];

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

  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<PublicService | null>(null);
  const [selectedProfessional, setSelectedProfessional] = useState<PublicProfessional | null>(null);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [selectedTime, setSelectedTime] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");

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

  const handleSubmit = async () => {
    if (!clientName.trim() || !clientPhone.trim()) {
      setError("Preencha seu nome e telefone");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/public/booking/${userId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: clientName.trim(),
          clientPhone: clientPhone.trim(),
          serviceId: selectedService!.id,
          professionalId: selectedProfessional!.id,
          date: selectedDate,
          time: selectedTime,
        }),
      });
      if (!res.ok) throw new Error("Falha ao agendar");
      setSuccess(true);
    } catch {
      setError("Erro ao criar agendamento. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  const nextDays = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i));

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-pink-50 to-white dark:from-gray-950 dark:to-gray-900 flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Carregando...</div>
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
            <p><strong>Servico:</strong> {selectedService?.name}</p>
            <p><strong>Profissional:</strong> {selectedProfessional?.name}</p>
            <p><strong>Data:</strong> {format(new Date(selectedDate + "T12:00:00"), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>
            <p><strong>Horario:</strong> {selectedTime}</p>
          </div>
          <p className="text-sm text-muted-foreground">Voce recebera uma confirmacao em breve.</p>
          <Button onClick={() => { setSuccess(false); setStep(1); setSelectedService(null); setSelectedProfessional(null); setSelectedTime(""); setClientName(""); setClientPhone(""); }} className="w-full" data-testid="button-new-booking">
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
          <p className="text-sm text-muted-foreground">Escolha o servico, profissional e horario</p>
        </div>

        <div className="flex items-center justify-center gap-2" data-testid="booking-steps">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step >= s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                {s}
              </div>
              {s < 4 && <div className={`w-8 h-0.5 ${step > s ? "bg-primary" : "bg-muted"}`} />}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-3" data-testid="step-services">
            <h2 className="text-lg font-semibold">Escolha o servico</h2>
            {services.length === 0 ? (
              <Card className="p-6 text-center text-muted-foreground">Nenhum servico disponivel</Card>
            ) : (
              <div className="space-y-2">
                {services.map(service => (
                  <Card
                    key={service.id}
                    className={`p-4 cursor-pointer hover-elevate ${selectedService?.id === service.id ? "ring-2 ring-primary" : ""}`}
                    onClick={() => { setSelectedService(service); setStep(2); }}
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

        {step === 2 && (
          <div className="space-y-3" data-testid="step-professionals">
            <div className="flex items-center gap-2">
              <Button size="icon" variant="ghost" onClick={() => setStep(1)} data-testid="button-back-step1">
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
                    onClick={() => { setSelectedProfessional(prof); setStep(3); }}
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

        {step === 3 && (
          <div className="space-y-3" data-testid="step-datetime">
            <div className="flex items-center gap-2">
              <Button size="icon" variant="ghost" onClick={() => setStep(2)} data-testid="button-back-step2">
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
              <Button className="w-full" onClick={() => setStep(4)} data-testid="button-continue-step4">
                Continuar
              </Button>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4" data-testid="step-confirm">
            <div className="flex items-center gap-2">
              <Button size="icon" variant="ghost" onClick={() => setStep(3)} data-testid="button-back-step3">
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-lg font-semibold">Seus dados e confirmacao</h2>
            </div>

            <Card className="p-4 space-y-2 bg-muted/50">
              <p className="text-sm font-medium">Resumo do agendamento:</p>
              <div className="text-sm space-y-1 text-muted-foreground">
                <p className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5" /> {selectedService?.name} - R$ {Number(selectedService?.price).toFixed(2)}</p>
                <p className="flex items-center gap-2"><User className="w-3.5 h-3.5" /> {selectedProfessional?.name}</p>
                <p className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5" /> {format(new Date(selectedDate + "T12:00:00"), "dd 'de' MMMM", { locale: ptBR })}</p>
                <p className="flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> {selectedTime}</p>
              </div>
            </Card>

            <div className="space-y-3">
              <div>
                <Label>Seu nome *</Label>
                <Input
                  value={clientName}
                  onChange={e => setClientName(e.target.value)}
                  placeholder="Digite seu nome completo"
                  data-testid="input-booking-name"
                />
              </div>
              <div>
                <Label>Seu telefone (WhatsApp) *</Label>
                <Input
                  value={clientPhone}
                  onChange={e => setClientPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                  data-testid="input-booking-phone"
                />
              </div>
            </div>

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
