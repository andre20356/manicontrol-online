import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";
import { motion } from "framer-motion";
import {
  Calendar, DollarSign, TrendingUp, Users,
  ArrowUpRight, Star, Zap, Clock, ChevronRight,
  TrendingDown,
} from "lucide-react";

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

const statusConfig: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending:   { label: "Pendente",   color: "text-yellow-400", bg: "rgba(251,191,36,0.12)",  border: "rgba(251,191,36,0.25)"  },
  confirmed: { label: "Confirmado", color: "text-primary",    bg: "rgba(34,197,94,0.12)",   border: "rgba(34,197,94,0.25)"   },
  cancelled: { label: "Cancelado",  color: "text-red-400",    bg: "rgba(239,68,68,0.12)",   border: "rgba(239,68,68,0.25)"   },
  completed: { label: "Finalizado", color: "text-blue-400",   bg: "rgba(56,189,248,0.12)",  border: "rgba(56,189,248,0.25)"  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.35, ease: "easeOut" } }),
};

const kpis = [
  { label: "Agendamentos Hoje",  key: "todayAppointments", prefix: "",     icon: Calendar,    color: "#22C55E", iconBg: "rgba(34,197,94,0.12)"   },
  { label: "Faturamento Hoje",   key: "todayRevenue",      prefix: "R$ ",  icon: DollarSign,  color: "#818CF8", iconBg: "rgba(129,140,248,0.12)" },
  { label: "Faturamento Mensal", key: "monthRevenue",      prefix: "R$ ",  icon: TrendingUp,  color: "#38BDF8", iconBg: "rgba(56,189,248,0.12)"  },
  { label: "Total de Clientes",  key: "totalClients",      prefix: "",     icon: Users,       color: "#F472B6", iconBg: "rgba(244,114,182,0.12)" },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border/60 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-xs text-muted-foreground mb-1">{label}</p>
        <p className="text-sm font-bold text-foreground">R$ {payload[0]?.value?.toFixed(2)}</p>
      </div>
    );
  }
  return null;
};

function LoadingSkeleton() {
  return (
    <div className="p-6 space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map((i) => <Skeleton key={i} className="h-[108px] rounded-2xl" />)}
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        <Skeleton className="lg:col-span-2 h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
      <Skeleton className="h-14 rounded-2xl" />
    </div>
  );
}

export default function Dashboard() {
  const { data, isLoading } = useQuery<DashboardData>({ queryKey: ["/api/dashboard"] });

  if (isLoading) return <LoadingSkeleton />;

  const today = format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR });

  const getValue = (key: string, prefix: string) => {
    const raw = (data as any)?.[key];
    if (raw === undefined || raw === null) return prefix ? `${prefix}0,00` : "0";
    return `${prefix}${raw}`;
  };

  return (
    <div className="p-6 space-y-5 max-w-7xl mx-auto">

      {/* KPI Cards — 4 across */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <motion.div
            key={kpi.key}
            custom={i}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
          >
            <div
              className="p-5 rounded-2xl border border-white/[0.06] bg-card cursor-default transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20"
              data-testid={`card-kpi-${kpi.key}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-9 h-9 rounded-[10px] flex items-center justify-center flex-shrink-0"
                  style={{ background: kpi.iconBg }}
                >
                  <kpi.icon className="w-4 h-4" style={{ color: kpi.color }} />
                </div>
                <div
                  className="flex items-center gap-1 rounded-full px-2 py-0.5"
                  style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)" }}
                >
                  <ArrowUpRight className="w-3 h-3 text-primary" />
                  <span className="text-[10px] font-semibold text-primary">+0%</span>
                </div>
              </div>
              <p
                className="text-2xl font-bold tracking-tight text-foreground"
                data-testid={`stat-value-${kpi.key}`}
              >
                {getValue(kpi.key, kpi.prefix)}
              </p>
              <p className="text-xs text-muted-foreground mt-1.5">{kpi.label}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Chart + Appointments */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Area Chart */}
        <motion.div
          className="lg:col-span-2 bg-card rounded-2xl border border-white/[0.06] p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28, duration: 0.4 }}
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-foreground text-sm">Faturamento Semanal</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Receita dos últimos 7 dias</p>
            </div>
            <div className="flex gap-1.5">
              {["7D", "30D", "3M"].map((p, i) => (
                <div
                  key={p}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-all ${
                    i === 0
                      ? "text-primary border border-primary/25"
                      : "text-muted-foreground border border-transparent hover:border-border/50"
                  }`}
                  style={i === 0 ? { background: "rgba(34,197,94,0.1)" } : {}}
                >
                  {p}
                </div>
              ))}
            </div>
          </div>
          {data?.weeklyRevenue && data.weeklyRevenue.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={data.weeklyRevenue} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
                <defs>
                  <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#22C55E" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0}    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#22C55E"
                  strokeWidth={2.5}
                  fill="url(#revGradient)"
                  dot={false}
                  activeDot={{ r: 5, fill: "#22C55E", stroke: "hsl(var(--background))", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[200px] flex flex-col items-center justify-center text-muted-foreground">
              <TrendingUp className="w-10 h-10 mb-3 opacity-20" />
              <p className="text-sm">Nenhum dado ainda</p>
            </div>
          )}
        </motion.div>

        {/* Upcoming Appointments */}
        <motion.div
          className="bg-card rounded-2xl border border-white/[0.06] p-5 flex flex-col"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.33, duration: 0.4 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-foreground text-sm">Próximos Atendimentos</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Agendados para hoje</p>
            </div>
            <div className="flex items-center gap-1 text-primary text-xs font-medium cursor-pointer">
              Ver todos <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {data?.upcomingAppointments && data.upcomingAppointments.length > 0 ? (
            <div className="flex flex-col gap-2.5 flex-1">
              {data.upcomingAppointments.slice(0, 4).map((apt) => {
                const st = statusConfig[apt.status] || statusConfig.pending;
                const initials = apt.clientName?.[0] || "?";
                return (
                  <div
                    key={apt.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl border"
                    style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.05)" }}
                    data-testid={`apt-item-${apt.id}`}
                  >
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-[13px] font-bold text-white"
                      style={{ background: "linear-gradient(135deg, #22C55E, #16A34A)" }}
                    >
                      {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12.5px] font-semibold text-foreground truncate">{apt.clientName}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{apt.serviceName}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="flex items-center gap-1 text-muted-foreground text-[11px]">
                        <Clock className="w-2.5 h-2.5" />
                        {apt.time}
                      </div>
                      <div
                        className="mt-1 inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold"
                        style={{ background: st.bg, border: `1px solid ${st.border}` }}
                      >
                        <span className={st.color}>{st.label}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground py-8">
              <div className="w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center mb-3">
                <Calendar className="w-6 h-6 opacity-30" />
              </div>
              <p className="text-sm font-medium">Nenhum atendimento hoje</p>
              <p className="text-xs text-muted-foreground/60 mt-1 text-center">Agende um atendimento para começar</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Bottom row — Top Professionals */}
      {data?.topProfessionals && data.topProfessionals.length > 0 && (
        <motion.div
          className="bg-card rounded-2xl border border-white/[0.06] p-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.38, duration: 0.4 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-foreground text-sm">Top Profissionais</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Por atendimentos realizados</p>
            </div>
            <Star className="w-4 h-4 text-yellow-400 opacity-60" />
          </div>
          <div className="flex flex-col gap-3">
            {data.topProfessionals.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                    i === 0 ? "bg-yellow-500/20 text-yellow-400" :
                    i === 1 ? "bg-slate-500/20 text-slate-400" :
                             "bg-orange-500/20 text-orange-400"
                  }`}
                >
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1.5 rounded-full bg-muted/50 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${Math.min((p.total / (data.topProfessionals[0]?.total || 1)) * 100, 100)}%` }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground flex-shrink-0">{p.total} atend.</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
