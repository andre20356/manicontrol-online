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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Plus, DollarSign, CreditCard, Banknote, Smartphone, TrendingUp, TrendingDown, BarChart3 } from "lucide-react";
import { format } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import type { Payment, Client, Professional } from "@shared/schema";

const paymentMethods = [
  { value: "pix", label: "PIX", icon: Smartphone },
  { value: "card", label: "Cartao", icon: CreditCard },
  { value: "cash", label: "Dinheiro", icon: Banknote },
];

interface ReportsData {
  todayRevenue: string;
  monthRevenue: string;
  monthExpenses: string;
  monthProfit: string;
  popularServices: Array<{ name: string; count: number; revenue: number }>;
  methodBreakdown: Record<string, number>;
}

const CHART_COLORS = ["hsl(340, 80%, 55%)", "hsl(200, 80%, 50%)", "hsl(150, 70%, 45%)", "hsl(280, 60%, 55%)", "hsl(30, 90%, 55%)", "hsl(0, 70%, 55%)"];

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
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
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
  const { data: reports } = useQuery<ReportsData>({ queryKey: ["/api/reports"] });

  const sortedPayments = [...(payments || [])].sort((a, b) => b.date.localeCompare(a.date));

  const methodData = reports?.methodBreakdown ? Object.entries(reports.methodBreakdown).map(([method, amount]) => ({
    name: methodLabel(method),
    value: amount,
  })) : [];

  return (
    <div className="p-4 sm:p-6 space-y-6">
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

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">Resumo</TabsTrigger>
          <TabsTrigger value="payments" data-testid="tab-payments">Pagamentos</TabsTrigger>
          <TabsTrigger value="reports" data-testid="tab-reports">Relatorios</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 pt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-green-500/10 flex items-center justify-center flex-shrink-0">
                  <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Faturamento hoje</p>
                  <p className="text-xl font-bold text-green-600 dark:text-green-400" data-testid="text-today-revenue">R$ {reports?.todayRevenue || "0.00"}</p>
                </div>
              </div>
            </Card>
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Receita do mes</p>
                  <p className="text-xl font-bold text-blue-600 dark:text-blue-400" data-testid="text-month-revenue">R$ {reports?.monthRevenue || "0.00"}</p>
                </div>
              </div>
            </Card>
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-red-500/10 flex items-center justify-center flex-shrink-0">
                  <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Despesas do mes</p>
                  <p className="text-xl font-bold text-red-600 dark:text-red-400" data-testid="text-month-expenses">R$ {reports?.monthExpenses || "0.00"}</p>
                </div>
              </div>
            </Card>
            <Card className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                  <BarChart3 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Lucro do mes</p>
                  <p className={`text-xl font-bold ${Number(reports?.monthProfit || 0) >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`} data-testid="text-month-profit">
                    R$ {reports?.monthProfit || "0.00"}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="p-5">
              <h3 className="font-semibold mb-4">Pagamentos por metodo</h3>
              {methodData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={methodData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                      {methodData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value: number) => [`R$ ${value.toFixed(2)}`, "Valor"]} contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-sm text-muted-foreground">Sem dados</div>
              )}
            </Card>
            <Card className="p-5">
              <h3 className="font-semibold mb-4">Servicos mais vendidos</h3>
              {reports?.popularServices && reports.popularServices.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={reports.popularServices.slice(0, 5)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis type="number" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                    <YAxis dataKey="name" type="category" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} width={100} />
                    <Tooltip formatter={(value: number) => [value, "Atendimentos"]} contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 12 }} />
                    <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex items-center justify-center text-sm text-muted-foreground">Sem dados</div>
              )}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="payments" className="space-y-4 pt-4">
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
                          {p.description && <p className="text-xs text-muted-foreground">{p.description}</p>}
                        </div>
                      </div>
                      <Badge variant="secondary">{methodLabel(p.method)}</Badge>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="reports" className="space-y-6 pt-4">
          <Card className="p-5">
            <h3 className="font-semibold mb-4">Servicos mais vendidos (detalhado)</h3>
            {reports?.popularServices && reports.popularServices.length > 0 ? (
              <div className="space-y-2">
                {reports.popularServices.map((s, i) => (
                  <div key={s.name} className="flex items-center gap-3 p-3 rounded-md bg-muted/30" data-testid={`popular-service-${i}`}>
                    <span className="text-xs text-muted-foreground w-5 flex-shrink-0">{i + 1}.</span>
                    <span className="text-sm font-medium flex-1">{s.name}</span>
                    <span className="text-sm text-muted-foreground">{s.count} atendimentos</span>
                    <span className="text-sm font-medium">R$ {s.revenue.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Sem dados para exibir</p>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
