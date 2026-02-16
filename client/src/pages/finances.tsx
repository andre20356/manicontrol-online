import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, DollarSign, CreditCard, Banknote, Smartphone } from "lucide-react";
import { format } from "date-fns";
import type { Payment, Client, Professional } from "@shared/schema";

const paymentMethods = [
  { value: "pix", label: "PIX", icon: Smartphone },
  { value: "card", label: "Cartao", icon: CreditCard },
  { value: "cash", label: "Dinheiro", icon: Banknote },
];

function PaymentForm({ onSuccess }: { onSuccess: () => void }) {
  const { toast } = useToast();
  const { data: clients } = useQuery<Client[]>({ queryKey: ["/api/clients"] });
  const { data: professionals } = useQuery<Professional[]>({ queryKey: ["/api/professionals"] });

  const [form, setForm] = useState({
    clientId: "",
    professionalId: "",
    amount: "",
    method: "pix",
    date: format(new Date(), "yyyy-MM-dd"),
    description: "",
  });

  const mutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const payload = {
        ...data,
        clientId: data.clientId ? Number(data.clientId) : null,
        professionalId: data.professionalId ? Number(data.professionalId) : null,
        amount: data.amount,
      };
      await apiRequest("POST", "/api/payments", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({ title: "Pagamento registrado" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Erro ao registrar pagamento", variant: "destructive" });
    },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }} className="space-y-4">
      <div>
        <Label>Valor (R$) *</Label>
        <Input type="number" step="0.01" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required data-testid="input-payment-amount" />
      </div>
      <div>
        <Label>Forma de pagamento *</Label>
        <Select value={form.method} onValueChange={(v) => setForm({ ...form, method: v })}>
          <SelectTrigger data-testid="select-payment-method"><SelectValue /></SelectTrigger>
          <SelectContent>
            {paymentMethods.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Cliente</Label>
        <Select value={form.clientId} onValueChange={(v) => setForm({ ...form, clientId: v })}>
          <SelectTrigger data-testid="select-payment-client"><SelectValue placeholder="Selecionar (opcional)" /></SelectTrigger>
          <SelectContent>
            {clients?.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Profissional</Label>
        <Select value={form.professionalId} onValueChange={(v) => setForm({ ...form, professionalId: v })}>
          <SelectTrigger data-testid="select-payment-prof"><SelectValue placeholder="Selecionar (opcional)" /></SelectTrigger>
          <SelectContent>
            {professionals?.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Data *</Label>
        <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required data-testid="input-payment-date" />
      </div>
      <div>
        <Label>Descricao</Label>
        <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} data-testid="input-payment-desc" />
      </div>
      <Button type="submit" className="w-full" disabled={mutation.isPending} data-testid="button-save-payment">
        {mutation.isPending ? "Salvando..." : "Registrar pagamento"}
      </Button>
    </form>
  );
}

function methodIcon(method: string) {
  if (method === "pix") return <Smartphone className="w-4 h-4" />;
  if (method === "card") return <CreditCard className="w-4 h-4" />;
  return <Banknote className="w-4 h-4" />;
}

function methodLabel(method: string) {
  const found = paymentMethods.find((m) => m.value === method);
  return found ? found.label : method;
}

export default function Finances() {
  const [open, setOpen] = useState(false);
  const { data: payments, isLoading } = useQuery<Payment[]>({ queryKey: ["/api/payments"] });
  const { data: clients } = useQuery<Client[]>({ queryKey: ["/api/clients"] });
  const { data: professionals } = useQuery<Professional[]>({ queryKey: ["/api/professionals"] });

  const today = format(new Date(), "yyyy-MM-dd");
  const currentMonth = format(new Date(), "yyyy-MM");

  const todayTotal = payments?.filter((p) => p.date === today).reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const monthTotal = payments?.filter((p) => p.date.startsWith(currentMonth)).reduce((sum, p) => sum + Number(p.amount), 0) || 0;

  const sortedPayments = [...(payments || [])].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight" data-testid="text-finances-title">Financeiro</h1>
          <p className="text-sm text-muted-foreground">{payments?.length || 0} pagamentos registrados</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-payment"><Plus className="w-4 h-4 mr-2" /> Novo pagamento</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Registrar pagamento</DialogTitle>
            </DialogHeader>
            <PaymentForm onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Card className="p-5">
          <p className="text-sm text-muted-foreground mb-1">Faturamento hoje</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400" data-testid="text-today-revenue">R$ {todayTotal.toFixed(2)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted-foreground mb-1">Faturamento do mes</p>
          <p className="text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="text-month-revenue">R$ {monthTotal.toFixed(2)}</p>
        </Card>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-md" />)}</div>
      ) : sortedPayments.length === 0 ? (
        <Card className="p-12 text-center">
          <DollarSign className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Nenhum pagamento registrado</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {sortedPayments.map((p) => {
            const clientName = clients?.find((c) => c.id === p.clientId)?.name;
            const profName = professionals?.find((pr) => pr.id === p.professionalId)?.name;
            return (
              <Card key={p.id} className="p-4" data-testid={`card-payment-${p.id}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-md bg-green-500/10 flex items-center justify-center flex-shrink-0">
                      {methodIcon(p.method)}
                    </div>
                    <div>
                      <p className="text-sm font-medium">R$ {Number(p.amount).toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">
                        {p.date} {clientName ? `- ${clientName}` : ""} {profName ? `(${profName})` : ""}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary">{methodLabel(p.method)}</Badge>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
