import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Plus, DollarSign, CreditCard, Banknote, Smartphone, TrendingUp, TrendingDown, BarChart3, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { format } from "date-fns";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, BarChart, Bar } from "recharts";
import { motion } from "framer-motion";
import type { Payment, Client, Professional } from "@shared/schema";

const paymentMethods = [
  { value: "pix", label: "PIX", icon: Smartphone },
  { value: "card", label: "Cartão", icon: CreditCard },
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

const CHART_COLORS = [
  "hsl(142, 71%, 45%)",
  "hsl(199, 89%, 48%)",
  "hsl(280, 65%, 60%)",
  "hsl(30, 90%, 55%)",
  "hsl(0, 84%, 60%)",
];

const methodLabel = (method: string) => paymentMethods.find((m) => m.value === method)?.label || method;

const methodIcon = (method: string) => {
  if (method === "pix") return <Smartphone className="w-4 h-4 text-primary" />;
  if (method === "card") return <CreditCard className="w-4 h-4 text-blue-400" />;
  return <Banknote className="w-4 h-4 text-yellow-400" />;
};

const methodColor = (method: string) => {
  if (method === "pix") return "bg-primary/15";
  if (method === "card") return "bg-blue-500/15";
  return "bg-yellow-500/15";
};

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
      toast({ title: "Pagamento registrado com sucesso" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Erro ao registrar pagamento", variant: "destructive" });
    },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }} className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Valor (R$) *</Label>
        <Input type="number" step="0.01" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required placeholder="0,00" data-testid="input-payment-amount" className="rounded-xl" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Forma de Pagamento *</Label>
        <Select value={form.method} onValueChange={(v) => setForm({ ...form, method: v })}>
          <SelectTrigger data-testid="select-payment-method" className="rounded-xl"><SelectValue /></SelectTrigger>
          <SelectContent>
            {paymentMethods.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Cliente</Label>
        <Select value={form.clientId} onValueChange={(v) => setForm({ ...form, clientId: v })}>
          <SelectTrigger data-testid="select-payment-client" className="rounded-xl"><SelectValue placeholder="Selecionar (opcional)" /></SelectTrigger>
          <SelectContent>
            {clients?.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Profissional</Label>
        <Select value={form.professionalId} onValueChange={(v) => setForm({ ...form, professionalId: v })}>
          <SelectTrigger data-testid="select-payment-prof" className="rounded-xl"><SelectValue placeholder="Selecionar (opcional)" /></SelectTrigger>
          <SelectContent>
            {professionals?.map((p) => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Data *</Label>
        <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required data-testid="input-payment-date" className="rounded-xl" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Descrição</Label>
        <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Opcional" data-testid="input-payment-desc" className="rounded-xl" />
      </div>
      <Button type="submit" className="w-full rounded-xl" disabled={mutation.isPending} data-testid="button-save-payment">
        {mutation.isPending ? "Salvando..." : "Registrar Pagamento"}
      </Button>
    </form>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-xl px-4 py-3 shadow-xl">
        <p className="text-xs text-muted-foreground mb-1">{label}</p>
        <p className="text-sm font-bold text-foreground">R$ {payload[0]?.value?.toFixed(2)}</p>
      </div>
    );
  }
  return null;
};

export default function Finances() {
  const [open, setOpen] = useState(false);
  const { data: payments, isLoading } = useQuery<Payment[]>({ queryKey: ["/api/payments"] });
  const { data: clients } = useQuery<Client[]>({ queryKey: ["/api/clients"] });
  const { data: professionals } = useQuery<Professional[]>({ queryKey: ["/api/professionals"] });
  const { data: reports } = useQuery<ReportsData>({ queryKey: ["/api/reports"] });

  const sortedPayments = [...(payments || [])].sort((a, b) => b.date.localeCompare(a.date));
  const methodData = reports?.methodBreakdown
    ? Object.entries(reports.methodBreakdown).map(([method, amount]) => ({ name: methodLabel(method), value: amount }))
    : [];

  const isProfit = Number(reports?.monthProfit || 0) >= 0;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-finances-title">Financeiro</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{payments?.length || 0} pagamentos registrados</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl" data-testid="button-add-payment">
              <Plus className="w-4 h-4 mr-2" /> Novo Pagamento
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Registrar Pagamento</DialogTitle>
            </DialogHeader>
            <PaymentForm onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="overview">
        <TabsList className="rounded-xl">
          <TabsTrigger value="overview" className="rounded-lg" data-testid="tab-overview">Resumo</TabsTrigger>
          <TabsTrigger value="payments" className="rounded-lg" data-testid="tab-payments">Pagamentos</TabsTrigger>
          <TabsTrigger value="reports" className="rounded-lg" data-testid="tab-reports">Relatórios</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 pt-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: DollarSign, label: "Faturamento hoje", value: `R$ ${reports?.todayRevenue || "0.00"}`, color: "text-primary", iconBg: "bg-primary/15 text-primary", testId: "text-today-revenue", trend: <ArrowUpRight className="w-3 h-3" /> },
              { icon: TrendingUp, label: "Receita do mês", value: `R$ ${reports?.monthRevenue || "0.00"}`, color: "text-blue-400", iconBg: "bg-blue-500/15 text-blue-400", testId: "text-month-revenue", trend: <ArrowUpRight className="w-3 h-3" /> },
              { icon: TrendingDown, label: "Despesas do mês", value: `R$ ${reports?.monthExpenses || "0.00"}`, color: "text-red-400", iconBg: "bg-red-500/15 text-red-400", testId: "text-month-expenses", trend: <ArrowDownRight className="w-3 h-3" /> },
              { icon: BarChart3, label: "Lucro do mês", value: `R$ ${reports?.monthProfit || "0.00"}`, color: isProfit ? "text-primary" : "text-red-400", iconBg: isProfit ? "bg-primary/15 text-primary" : "bg-red-500/15 text-red-400", testId: "text-month-profit", trend: isProfit ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" /> },
            ].map(({ icon: Icon, label, value, color, iconBg, testId, trend }, i) => (
              <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                <Card className="p-5 hover:-translate-y-0.5 transition-all border-border/50">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</p>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <p className={`text-2xl font-bold ${color}`} data-testid={testId}>{value}</p>
                  <div className={`flex items-center gap-1 mt-2 text-xs ${color}`}>
                    {trend}
                    <span>Este mês</span>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="p-6 border-border/50">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-semibold">Pagamentos por método</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Distribuição por forma de pagamento</p>
                </div>
              </div>
              {methodData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={methodData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={40} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      {methodData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => [`R$ ${value.toFixed(2)}`, "Valor"]}
                      contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex flex-col items-center justify-center text-muted-foreground">
                  <BarChart3 className="w-10 h-10 mb-2 opacity-30" />
                  <p className="text-sm">Sem dados</p>
                </div>
              )}
            </Card>

            <Card className="p-6 border-border/50">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-semibold">Serviços mais vendidos</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Top 5 por número de atendimentos</p>
                </div>
              </div>
              {reports?.popularServices && reports.popularServices.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={reports.popularServices.slice(0, 5)} layout="vertical" margin={{ left: -10, right: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                    <XAxis type="number" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis dataKey="name" type="category" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} width={90} axisLine={false} tickLine={false} />
                    <Tooltip
                      formatter={(value: number) => [value, "Atendimentos"]}
                      contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, fontSize: 12 }}
                    />
                    <Bar dataKey="count" fill="hsl(142, 71%, 45%)" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[220px] flex flex-col items-center justify-center text-muted-foreground">
                  <BarChart3 className="w-10 h-10 mb-2 opacity-30" />
                  <p className="text-sm">Sem dados</p>
                </div>
              )}
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="payments" className="space-y-4 pt-5">
          {isLoading ? (
            <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-18 rounded-2xl" />)}</div>
          ) : sortedPayments.length === 0 ? (
            <Card className="p-16 text-center border-border/50">
              <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-8 h-8 text-muted-foreground/40" />
              </div>
              <p className="font-medium text-foreground">Nenhum pagamento registrado</p>
              <p className="text-sm text-muted-foreground mt-1">Registre pagamentos para acompanhar sua receita</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {sortedPayments.map((p, i) => {
                const clientName = clients?.find((c) => c.id === p.clientId)?.name;
                const profName = professionals?.find((pr) => pr.id === p.professionalId)?.name;
                return (
                  <motion.div key={p.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                    <Card className="p-4 border-border/50 hover:border-border transition-colors" data-testid={`card-payment-${p.id}`}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${methodColor(p.method)}`}>
                            {methodIcon(p.method)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-bold text-primary">R$ {Number(p.amount).toFixed(2)}</p>
                              <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{methodLabel(p.method)}</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {p.date}
                              {clientName && ` · ${clientName}`}
                              {profName && ` · ${profName}`}
                              {p.description && ` · ${p.description}`}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="w-4 h-4 text-primary flex-shrink-0" />
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="reports" className="space-y-6 pt-5">
          <Card className="p-6 border-border/50">
            <h3 className="font-semibold mb-5">Serviços mais vendidos — detalhado</h3>
            {reports?.popularServices && reports.popularServices.length > 0 ? (
              <div className="space-y-2">
                {reports.popularServices.map((s, i) => (
                  <div key={s.name} className="flex items-center gap-4 p-3.5 rounded-xl bg-muted/20 border border-border/40" data-testid={`popular-service-${i}`}>
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                      i === 0 ? "bg-yellow-500/20 text-yellow-400" :
                      i === 1 ? "bg-slate-400/20 text-slate-400" :
                      "bg-orange-500/20 text-orange-400"
                    }`}>
                      {i + 1}
                    </div>
                    <span className="text-sm font-medium flex-1 text-foreground">{s.name}</span>
                    <span className="text-xs text-muted-foreground">{s.count} atendimentos</span>
                    <span className="text-sm font-bold text-primary">R$ {s.revenue.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-10 flex flex-col items-center text-muted-foreground">
                <BarChart3 className="w-10 h-10 mb-2 opacity-30" />
                <p className="text-sm">Sem dados para exibir</p>
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
