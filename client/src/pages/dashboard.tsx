import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, DollarSign, Users, Clock, TrendingUp, ArrowUpRight, Zap } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from "recharts";
import { motion } from "framer-motion";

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

const statusConfig: Record<string, { label: string; color: string }> = {
  pending: { label: "Pendente", color: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20" },
  confirmed: { label: "Confirmado", color: "bg-primary/15 text-primary border-primary/20" },
  cancelled: { label: "Cancelado", color: "bg-red-500/15 text-red-400 border-red-500/20" },
  completed: { label: "Finalizado", color: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.07, duration: 0.35, ease: "easeOut" } }),
};

function StatCard({ icon: Icon, label, value, accent, iconBg, index }: {
  icon: any; label: string; value: string; accent: string; iconBg: string; index: number;
}) {
  return (
    <motion.div custom={index} variants={cardVariants} initial="hidden" animate="visible">
      <Card className="p-5 hover:shadow-lg hover:shadow-black/20 transition-all duration-200 hover:-translate-y-0.5 cursor-default border-border/50">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">{label}</p>
            <p className={`text-2xl font-bold tracking-tight ${accent}`} data-testid={`stat-value-${label.toLowerCase().replace(/\s/g, '-')}`}>{value}</p>
          </div>
          <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-center gap-1 mt-3">
          <ArrowUpRight className="w-3 h-3 text-primary" />
          <span className="text-xs text-primary font-medium">Este mês</span>
        </div>
      </Card>
    </motion.div>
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

function LoadingSkeleton() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-7 w-52 rounded-lg" />
          <Skeleton className="h-4 w-36 rounded-lg" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <Skeleton className="h-72 lg:col-span-2 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
      <Skeleton className="h-52 rounded-2xl" />
    </div>
  );
}

export default function Dashboard() {
  const { data, isLoading } = useQuery<DashboardData>({ queryKey: ["/api/dashboard"] });

  if (isLoading) return <LoadingSkeleton />;

  const today = format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-dashboard-title">Dashboard</h1>
          <p className="text-sm text-muted-foreground capitalize mt-0.5">{today}</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/20">
          <Zap className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-medium text-primary">Ao vivo</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          index={0}
          icon={Calendar}
          label="Agendamentos hoje"
          value={String(data?.todayAppointments || 0)}
          accent="text-foreground"
          iconBg="bg-primary/15 text-primary"
        />
        <StatCard
          index={1}
          icon={DollarSign}
          label="Faturamento hoje"
          value={`R$ ${data?.todayRevenue || "0,00"}`}
          accent="text-primary"
          iconBg="bg-primary/15 text-primary"
        />
        <StatCard
          index={2}
          icon={TrendingUp}
          label="Faturamento do mês"
          value={`R$ ${data?.monthRevenue || "0,00"}`}
          accent="text-blue-400"
          iconBg="bg-blue-500/15 text-blue-400"
        />
        <StatCard
          index={3}
          icon={Users}
          label="Total de clientes"
          value={String(data?.totalClients || 0)}
          accent="text-purple-400"
          iconBg="bg-purple-500/15 text-purple-400"
        />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div
          className="lg:col-span-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <Card className="p-6 border-border/50">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-semibold text-foreground">Faturamento Semanal</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Receita dos últimos 7 dias</p>
              </div>
              <div className="w-8 h-8 rounded-xl bg-primary/15 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-primary" />
              </div>
            </div>
            {data?.weeklyRevenue && data.weeklyRevenue.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={data.weeklyRevenue} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(142, 71%, 45%)"
                    strokeWidth={2.5}
                    fill="url(#revenueGradient)"
                    dot={{ fill: "hsl(142, 71%, 45%)", strokeWidth: 0, r: 3 }}
                    activeDot={{ fill: "hsl(142, 71%, 45%)", r: 5, strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[220px] flex flex-col items-center justify-center text-muted-foreground">
                <TrendingUp className="w-10 h-10 mb-3 opacity-30" />
                <p className="text-sm">Nenhum dado de faturamento ainda</p>
              </div>
            )}
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
        >
          <Card className="p-6 border-border/50 h-full">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-semibold text-foreground">Top Profissionais</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Por atendimentos</p>
              </div>
            </div>
            {data?.topProfessionals && data.topProfessionals.length > 0 ? (
              <div className="space-y-4">
                {data.topProfessionals.map((p, i) => (
                  <div key={p.name} className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                      i === 0 ? "bg-yellow-500/20 text-yellow-400" :
                      i === 1 ? "bg-slate-500/20 text-slate-400" :
                      "bg-orange-500/20 text-orange-400"
                    }`}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-foreground">{p.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${Math.min((p.total / (data.topProfessionals[0]?.total || 1)) * 100, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground flex-shrink-0">{p.total}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-32 flex flex-col items-center justify-center text-muted-foreground">
                <Users className="w-8 h-8 mb-2 opacity-30" />
                <p className="text-sm">Nenhum profissional</p>
              </div>
            )}
          </Card>
        </motion.div>
      </div>

      {/* Upcoming Appointments */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
      >
        <Card className="p-6 border-border/50">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-foreground">Próximos Atendimentos</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Agendados para hoje</p>
            </div>
            <div className="w-8 h-8 rounded-xl bg-primary/15 flex items-center justify-center">
              <Calendar className="w-4 h-4 text-primary" />
            </div>
          </div>
          {data?.upcomingAppointments && data.upcomingAppointments.length > 0 ? (
            <div className="space-y-2">
              {data.upcomingAppointments.map((apt) => {
                const st = statusConfig[apt.status] || statusConfig.pending;
                return (
                  <div key={apt.id} className="flex flex-wrap items-center gap-3 p-3.5 rounded-xl bg-muted/30 border border-border/40 hover:border-border/80 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Clock className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">{apt.time}</span>
                        <span className="text-muted-foreground text-xs">—</span>
                        <span className="text-sm text-foreground font-medium">{apt.clientName}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground">{apt.serviceName}</span>
                        <span className="text-xs text-muted-foreground/50">com</span>
                        <span className="text-xs text-muted-foreground">{apt.professionalName}</span>
                      </div>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${st.color}`}>{st.label}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 flex flex-col items-center justify-center text-muted-foreground">
              <div className="w-14 h-14 rounded-2xl bg-muted/50 flex items-center justify-center mb-3">
                <Calendar className="w-7 h-7 opacity-40" />
              </div>
              <p className="text-sm font-medium">Nenhum atendimento hoje</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Agende um novo atendimento para começar</p>
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
