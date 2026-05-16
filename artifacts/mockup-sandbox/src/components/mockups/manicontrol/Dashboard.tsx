import { useState } from "react";
import {
  LayoutDashboard, Calendar, Users, Scissors, UserCheck,
  DollarSign, BarChart2, Settings, CreditCard, LogOut,
  Bell, Search, TrendingUp, TrendingDown, ChevronRight,
  Star, Clock, ArrowUpRight, Zap, Sun, Moon
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";

const weeklyData = [
  { dia: "Seg", valor: 420 },
  { dia: "Ter", valor: 780 },
  { dia: "Qua", valor: 560 },
  { dia: "Qui", valor: 940 },
  { dia: "Sex", valor: 1200 },
  { dia: "Sáb", valor: 880 },
  { dia: "Dom", valor: 340 },
];

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: Calendar, label: "Agenda", active: false },
  { icon: Users, label: "Clientes", active: false },
  { icon: Scissors, label: "Serviços", active: false },
  { icon: UserCheck, label: "Profissionais", active: false },
  { icon: DollarSign, label: "Financeiro", active: false },
  { icon: BarChart2, label: "Relatórios", active: false },
  { icon: Settings, label: "Configurações", active: false },
  { icon: CreditCard, label: "Assinatura", active: false },
];

const kpis = [
  {
    label: "Agendamentos Hoje",
    value: "12",
    sub: "+3 vs ontem",
    trend: "up",
    icon: Calendar,
    color: "#22C55E",
    bg: "rgba(34,197,94,0.1)",
  },
  {
    label: "Faturamento do Dia",
    value: "R$ 1.240",
    sub: "+18% vs ontem",
    trend: "up",
    icon: DollarSign,
    color: "#818CF8",
    bg: "rgba(129,140,248,0.1)",
  },
  {
    label: "Faturamento Mensal",
    value: "R$ 28.400",
    sub: "+12% vs mês anterior",
    trend: "up",
    icon: TrendingUp,
    color: "#38BDF8",
    bg: "rgba(56,189,248,0.1)",
  },
  {
    label: "Clientes Ativos",
    value: "184",
    sub: "+7 novos esta semana",
    trend: "up",
    icon: Users,
    color: "#F472B6",
    bg: "rgba(244,114,182,0.1)",
  },
  {
    label: "Taxa de Retorno",
    value: "68%",
    sub: "-2% vs mês anterior",
    trend: "down",
    icon: ArrowUpRight,
    color: "#FB923C",
    bg: "rgba(251,146,60,0.1)",
  },
  {
    label: "Ticket Médio",
    value: "R$ 103",
    sub: "+5% vs mês anterior",
    trend: "up",
    icon: Star,
    color: "#FBBF24",
    bg: "rgba(251,191,36,0.1)",
  },
];

const appointments = [
  { name: "Ana Souza", service: "Manicure Gel", time: "10:00", pro: "Juliana", status: "Confirmado" },
  { name: "Carla Mendes", service: "Pedicure Completa", time: "11:30", pro: "Mariana", status: "Pendente" },
  { name: "Fernanda Lima", service: "Unhas em Gel", time: "13:00", pro: "Juliana", status: "Confirmado" },
  { name: "Beatriz Costa", service: "Alongamento", time: "14:30", pro: "Paula", status: "Confirmado" },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: "#1E293B", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "10px 16px" }}>
        <p style={{ color: "#94A3B8", fontSize: 12, marginBottom: 4 }}>{label}</p>
        <p style={{ color: "#22C55E", fontWeight: 700, fontSize: 16 }}>R$ {payload[0].value}</p>
      </div>
    );
  }
  return null;
};

export function Dashboard() {
  const [darkMode, setDarkMode] = useState(true);

  return (
    <div style={{ display: "flex", height: "100vh", background: "#0B1120", fontFamily: "Inter, sans-serif", overflow: "hidden" }}>
      {/* Sidebar */}
      <div style={{
        width: 220,
        background: "linear-gradient(180deg, #0F172A 0%, #0B1120 100%)",
        borderRight: "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        flexDirection: "column",
        padding: "0",
        flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 10,
              background: "linear-gradient(135deg, #22C55E, #16A34A)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 0 16px rgba(34,197,94,0.3)"
            }}>
              <Scissors size={16} color="#fff" />
            </div>
            <div>
              <span style={{ color: "#F8FAFC", fontWeight: 700, fontSize: 15, letterSpacing: "-0.3px" }}>Mani</span>
              <span style={{ color: "#22C55E", fontWeight: 700, fontSize: 15, letterSpacing: "-0.3px" }}>Control</span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "16px 10px", display: "flex", flexDirection: "column", gap: 2 }}>
          {navItems.map((item) => (
            <div key={item.label} style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "9px 12px", borderRadius: 10, cursor: "pointer",
              background: item.active ? "rgba(34,197,94,0.12)" : "transparent",
              border: item.active ? "1px solid rgba(34,197,94,0.2)" : "1px solid transparent",
              transition: "all 0.2s",
            }}>
              <item.icon
                size={17}
                color={item.active ? "#22C55E" : "#64748B"}
                style={{ flexShrink: 0 }}
              />
              <span style={{
                color: item.active ? "#22C55E" : "#64748B",
                fontSize: 13.5, fontWeight: item.active ? 600 : 400,
              }}>
                {item.label}
              </span>
              {item.active && (
                <div style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 8px #22C55E" }} />
              )}
            </div>
          ))}
        </nav>

        {/* User footer */}
        <div style={{
          padding: "16px 10px",
          borderTop: "1px solid rgba(255,255,255,0.05)",
        }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "10px 12px", borderRadius: 10,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "linear-gradient(135deg, #22C55E, #16A34A)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, fontWeight: 700, color: "#fff", flexShrink: 0,
            }}>A</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: "#F8FAFC", fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>André George</div>
              <div style={{ color: "#22C55E", fontSize: 10.5, fontWeight: 500 }}>Plano Premium</div>
            </div>
            <LogOut size={14} color="#475569" style={{ cursor: "pointer", flexShrink: 0 }} />
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Top bar */}
        <div style={{
          display: "flex", alignItems: "center", gap: 16,
          padding: "16px 28px",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          background: "rgba(11,17,32,0.8)",
          backdropFilter: "blur(12px)",
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ color: "#F8FAFC", fontSize: 17, fontWeight: 700 }}>Bom dia, André 👋</div>
            <div style={{ color: "#475569", fontSize: 12 }}>Sexta-feira, 16 de maio de 2026</div>
          </div>

          {/* Search */}
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 10, padding: "8px 14px", width: 200,
          }}>
            <Search size={14} color="#475569" />
            <span style={{ color: "#475569", fontSize: 13 }}>Buscar...</span>
          </div>

          {/* Live badge */}
          <div style={{
            display: "flex", alignItems: "center", gap: 6,
            background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.25)",
            borderRadius: 20, padding: "5px 12px",
          }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 6px #22C55E" }} />
            <span style={{ color: "#22C55E", fontSize: 12, fontWeight: 600 }}>Ao vivo</span>
          </div>

          {/* Notifications */}
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
            display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", position: "relative",
          }}>
            <Bell size={16} color="#64748B" />
            <div style={{ position: "absolute", top: 8, right: 8, width: 7, height: 7, borderRadius: "50%", background: "#22C55E", border: "1.5px solid #0B1120" }} />
          </div>

          {/* Theme toggle */}
          <div onClick={() => setDarkMode(!darkMode)} style={{
            width: 36, height: 36, borderRadius: 10,
            background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
            display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
          }}>
            {darkMode ? <Sun size={16} color="#64748B" /> : <Moon size={16} color="#64748B" />}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: "auto", padding: "24px 28px", display: "flex", flexDirection: "column", gap: 20 }}>

          {/* KPI Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
            {kpis.map((kpi) => (
              <div key={kpi.label} style={{
                background: "#111827",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 16, padding: "18px 20px",
                display: "flex", flexDirection: "column", gap: 12,
                transition: "all 0.2s",
                cursor: "default",
              }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 10,
                    background: kpi.bg, display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <kpi.icon size={18} color={kpi.color} />
                  </div>
                  <div style={{
                    display: "flex", alignItems: "center", gap: 4,
                    background: kpi.trend === "up" ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)",
                    border: `1px solid ${kpi.trend === "up" ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)"}`,
                    borderRadius: 20, padding: "3px 8px",
                  }}>
                    {kpi.trend === "up"
                      ? <TrendingUp size={11} color="#22C55E" />
                      : <TrendingDown size={11} color="#EF4444" />
                    }
                    <span style={{ fontSize: 10.5, fontWeight: 600, color: kpi.trend === "up" ? "#22C55E" : "#EF4444" }}>
                      {kpi.sub.split(" ")[0]}
                    </span>
                  </div>
                </div>
                <div>
                  <div style={{ color: "#F8FAFC", fontSize: 22, fontWeight: 700, letterSpacing: "-0.5px" }}>{kpi.value}</div>
                  <div style={{ color: "#64748B", fontSize: 12, marginTop: 2 }}>{kpi.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Chart + Appointments */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 14 }}>
            {/* Area Chart */}
            <div style={{
              background: "#111827",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 16, padding: "20px 20px 12px",
            }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
                <div>
                  <div style={{ color: "#F8FAFC", fontSize: 14, fontWeight: 600 }}>Faturamento Semanal</div>
                  <div style={{ color: "#475569", fontSize: 12, marginTop: 2 }}>Últimos 7 dias</div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  {["7D", "30D", "3M"].map((p, i) => (
                    <div key={p} style={{
                      padding: "4px 10px", borderRadius: 7, fontSize: 11, fontWeight: 600, cursor: "pointer",
                      background: i === 0 ? "rgba(34,197,94,0.15)" : "transparent",
                      color: i === 0 ? "#22C55E" : "#475569",
                      border: i === 0 ? "1px solid rgba(34,197,94,0.25)" : "1px solid transparent",
                    }}>{p}</div>
                  ))}
                </div>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={weeklyData} margin={{ top: 4, right: 4, bottom: 0, left: -10 }}>
                  <defs>
                    <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22C55E" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="dia" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `R$${v}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="valor" stroke="#22C55E" strokeWidth={2.5} fill="url(#grad)" dot={false} activeDot={{ r: 5, fill: "#22C55E", stroke: "#0B1120", strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Appointments */}
            <div style={{
              background: "#111827",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 16, padding: "20px",
              display: "flex", flexDirection: "column",
            }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <div style={{ color: "#F8FAFC", fontSize: 14, fontWeight: 600 }}>Agendamentos de Hoje</div>
                <div style={{
                  display: "flex", alignItems: "center", gap: 4,
                  color: "#22C55E", fontSize: 12, fontWeight: 500, cursor: "pointer",
                }}>
                  Ver todos <ChevronRight size={13} />
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
                {appointments.map((apt, i) => (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "10px 12px", borderRadius: 10,
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.05)",
                  }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: "50%",
                      background: `hsl(${i * 60 + 140}, 60%, 35%)`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 13, fontWeight: 700, color: "#fff", flexShrink: 0,
                    }}>{apt.name[0]}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ color: "#F8FAFC", fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{apt.name}</div>
                      <div style={{ color: "#475569", fontSize: 11 }}>{apt.service}</div>
                    </div>
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <div style={{
                        display: "flex", alignItems: "center", gap: 4,
                        color: "#64748B", fontSize: 11,
                      }}>
                        <Clock size={10} />
                        {apt.time}
                      </div>
                      <div style={{
                        marginTop: 3,
                        display: "inline-block",
                        padding: "2px 7px", borderRadius: 20, fontSize: 10, fontWeight: 600,
                        background: apt.status === "Confirmado" ? "rgba(34,197,94,0.12)" : "rgba(251,191,36,0.12)",
                        color: apt.status === "Confirmado" ? "#22C55E" : "#FBBF24",
                        border: `1px solid ${apt.status === "Confirmado" ? "rgba(34,197,94,0.2)" : "rgba(251,191,36,0.2)"}`,
                      }}>{apt.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom row */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
            {[
              { label: "Próximo agendamento", value: "14h30 — Beatriz Costa", icon: Calendar, color: "#22C55E" },
              { label: "Top profissional hoje", value: "Juliana (4 atend.)", icon: Star, color: "#FBBF24" },
              { label: "Serviço mais vendido", value: "Manicure Gel (38%)", icon: Zap, color: "#818CF8" },
            ].map((item) => (
              <div key={item.label} style={{
                background: "#111827",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 14, padding: "16px 18px",
                display: "flex", alignItems: "center", gap: 12,
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: `${item.color}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                  <item.icon size={16} color={item.color} />
                </div>
                <div>
                  <div style={{ color: "#475569", fontSize: 11 }}>{item.label}</div>
                  <div style={{ color: "#F8FAFC", fontSize: 13, fontWeight: 600, marginTop: 2 }}>{item.value}</div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
