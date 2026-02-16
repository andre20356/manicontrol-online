import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, DollarSign, Users, Clock, TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

interface DashboardData {
  todayAppointments: number;
  todayRevenue: string;
  monthRevenue: string;
  totalClients: number;
  upcomingAppointments: Array<{
    id: number;
    clientName: string;
    serviceName: string;
    professionalName: string;
    time: string;
    status: string;
  }>;
  weeklyRevenue: Array<{ day: string; revenue: number }>;
  topProfessionals: Array<{ name: string; total: number }>;
}

function StatCard({ icon: Icon, label, value, accent }: { icon: any; label: string; value: string; accent: string }) {
  return (
    <Card className="p-5 hover-elevate">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground mb-1">{label}</p>
          <p className="text-2xl font-bold tracking-tight">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-md flex items-center justify-center flex-shrink-0 ${accent}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </Card>
  );
}

const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Pendente", variant: "outline" },
  confirmed: { label: "Confirmado", variant: "default" },
  cancelled: { label: "Cancelado", variant: "destructive" },
  completed: { label: "Finalizado", variant: "secondary" },
};

export default function Dashboard() {
  const { data, isLoading } = useQuery<DashboardData>({ queryKey: ["/api/dashboard"] });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-1" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24 rounded-md" />)}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <Skeleton className="h-64 lg:col-span-2 rounded-md" />
          <Skeleton className="h-64 rounded-md" />
        </div>
      </div>
    );
  }

  const today = format(new Date(), "EEEE, d 'de' MMMM");

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold tracking-tight" data-testid="text-dashboard-title">Dashboard</h1>
        <p className="text-sm text-muted-foreground capitalize">{today}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Calendar} label="Agendamentos hoje" value={String(data?.todayAppointments || 0)} accent="bg-primary/10 text-primary" />
        <StatCard icon={DollarSign} label="Faturamento hoje" value={`R$ ${data?.todayRevenue || "0,00"}`} accent="bg-green-500/10 text-green-600 dark:text-green-400" />
        <StatCard icon={TrendingUp} label="Faturamento do mes" value={`R$ ${data?.monthRevenue || "0,00"}`} accent="bg-blue-500/10 text-blue-600 dark:text-blue-400" />
        <StatCard icon={Users} label="Total de clientes" value={String(data?.totalClients || 0)} accent="bg-purple-500/10 text-purple-600 dark:text-purple-400" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="p-5 lg:col-span-2">
          <h3 className="font-semibold mb-4">Faturamento semanal</h3>
          {data?.weeklyRevenue && data.weeklyRevenue.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.weeklyRevenue}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="day" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 12 }}
                  formatter={(value: number) => [`R$ ${value.toFixed(2)}`, "Faturamento"]}
                />
                <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-sm text-muted-foreground">
              Sem dados de faturamento
            </div>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold mb-4">Top profissionais</h3>
          {data?.topProfessionals && data.topProfessionals.length > 0 ? (
            <div className="space-y-3">
              {data.topProfessionals.map((p, i) => (
                <div key={p.name} className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground w-5">{i + 1}.</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.total} atendimentos</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Nenhum profissional cadastrado</p>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="font-semibold mb-4">Proximos atendimentos</h3>
        {data?.upcomingAppointments && data.upcomingAppointments.length > 0 ? (
          <div className="space-y-3">
            {data.upcomingAppointments.map((apt) => {
              const st = statusMap[apt.status] || statusMap.pending;
              return (
                <div key={apt.id} className="flex flex-wrap items-center gap-3 p-3 rounded-md bg-muted/30">
                  <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-sm font-medium">{apt.time}</span>
                  <span className="text-sm text-muted-foreground">-</span>
                  <span className="text-sm">{apt.clientName}</span>
                  <span className="text-xs text-muted-foreground hidden sm:inline">{apt.serviceName}</span>
                  <span className="text-xs text-muted-foreground hidden md:inline">com {apt.professionalName}</span>
                  <Badge variant={st.variant} className="ml-auto">{st.label}</Badge>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Nenhum atendimento agendado para hoje</p>
        )}
      </Card>
    </div>
  );
}
