import { useState } from "react";
import {
  LayoutDashboard, Calendar, Users, Scissors, UserCheck,
  DollarSign, BarChart2, Settings, CreditCard, LogOut,
  ChevronRight, Sparkles
} from "lucide-react";

const navGroups = [
  {
    label: "PRINCIPAL",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", active: true, badge: null },
      { icon: Calendar, label: "Agenda", active: false, badge: "3" },
      { icon: Users, label: "Clientes", active: false, badge: null },
    ]
  },
  {
    label: "GESTÃO",
    items: [
      { icon: Scissors, label: "Serviços", active: false, badge: null },
      { icon: UserCheck, label: "Profissionais", active: false, badge: null },
      { icon: DollarSign, label: "Financeiro", active: false, badge: null },
    ]
  },
  {
    label: "ANÁLISES",
    items: [
      { icon: BarChart2, label: "Relatórios", active: false, badge: null },
    ]
  },
  {
    label: "CONTA",
    items: [
      { icon: Settings, label: "Configurações", active: false, badge: null },
      { icon: CreditCard, label: "Assinatura", active: false, badge: null },
    ]
  }
];

export function Sidebar() {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div style={{
      display: "flex",
      height: "100vh",
      background: "#0B1120",
      fontFamily: "Inter, sans-serif",
      alignItems: "center",
      justifyContent: "center",
      padding: 40,
      gap: 40,
    }}>
      {/* Sidebar collapsed */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
        <div style={{ color: "#94A3B8", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>Compacta</div>
        <div style={{
          width: 68,
          background: "linear-gradient(180deg, #0F172A 0%, #0B1120 100%)",
          borderRadius: 20,
          border: "1px solid rgba(255,255,255,0.06)",
          display: "flex", flexDirection: "column", alignItems: "center",
          padding: "20px 0",
          gap: 4,
          height: 560,
          boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
        }}>
          {/* Logo icon */}
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #22C55E, #16A34A)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 0 16px rgba(34,197,94,0.35)",
            marginBottom: 16,
          }}>
            <Scissors size={16} color="#fff" />
          </div>

          {navGroups.map((group) => (
            <div key={group.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, width: "100%", padding: "0 8px", marginBottom: 6 }}>
              {group.items.map((item) => (
                <div key={item.label} style={{
                  width: "100%", height: 40,
                  borderRadius: 10, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: item.active ? "rgba(34,197,94,0.15)" : "transparent",
                  border: item.active ? "1px solid rgba(34,197,94,0.25)" : "1px solid transparent",
                  position: "relative",
                  transition: "all 0.2s",
                }}>
                  <item.icon size={18} color={item.active ? "#22C55E" : "#475569"} />
                  {item.badge && (
                    <div style={{
                      position: "absolute", top: 6, right: 6,
                      width: 16, height: 16, borderRadius: "50%",
                      background: "#22C55E", color: "#000",
                      fontSize: 9, fontWeight: 700,
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>{item.badge}</div>
                  )}
                </div>
              ))}
            </div>
          ))}

          <div style={{ marginTop: "auto", padding: "0 8px", width: "100%" }}>
            <div style={{
              width: "100%", height: 40, borderRadius: 10, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.15)",
            }}>
              <LogOut size={15} color="#EF4444" />
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar expanded — main focus */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
        <div style={{ color: "#94A3B8", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>Expandida</div>
        <div style={{
          width: 240,
          background: "linear-gradient(180deg, #0F172A 0%, #0B1120 100%)",
          borderRadius: 20,
          border: "1px solid rgba(255,255,255,0.06)",
          display: "flex", flexDirection: "column",
          padding: 0,
          height: 560,
          boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
          overflow: "hidden",
        }}>
          {/* Header */}
          <div style={{ padding: "20px 18px 16px", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: "linear-gradient(135deg, #22C55E, #16A34A)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 0 16px rgba(34,197,94,0.35)",
              }}>
                <Scissors size={16} color="#fff" />
              </div>
              <div>
                <span style={{ color: "#F8FAFC", fontWeight: 700, fontSize: 15, letterSpacing: "-0.3px" }}>Mani</span>
                <span style={{ color: "#22C55E", fontWeight: 700, fontSize: 15, letterSpacing: "-0.3px" }}>Control</span>
              </div>
            </div>
          </div>

          {/* Nav groups */}
          <nav style={{ flex: 1, padding: "14px 10px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 0 }}>
            {navGroups.map((group) => (
              <div key={group.label} style={{ marginBottom: 14 }}>
                <div style={{ color: "#2D3F55", fontSize: 9.5, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", padding: "0 10px 6px" }}>
                  {group.label}
                </div>
                {group.items.map((item) => (
                  <div
                    key={item.label}
                    onMouseEnter={() => setHovered(item.label)}
                    onMouseLeave={() => setHovered(null)}
                    style={{
                      display: "flex", alignItems: "center", gap: 10,
                      padding: "9px 10px", borderRadius: 10, cursor: "pointer",
                      background: item.active
                        ? "rgba(34,197,94,0.1)"
                        : hovered === item.label ? "rgba(255,255,255,0.04)" : "transparent",
                      border: item.active
                        ? "1px solid rgba(34,197,94,0.18)"
                        : "1px solid transparent",
                      transition: "all 0.18s",
                      marginBottom: 1,
                    }}
                  >
                    <item.icon
                      size={16}
                      color={item.active ? "#22C55E" : hovered === item.label ? "#94A3B8" : "#475569"}
                    />
                    <span style={{
                      color: item.active ? "#22C55E" : hovered === item.label ? "#94A3B8" : "#64748B",
                      fontSize: 13, fontWeight: item.active ? 600 : 400, flex: 1,
                    }}>
                      {item.label}
                    </span>
                    {item.badge && (
                      <div style={{
                        padding: "1px 7px", borderRadius: 20,
                        background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.25)",
                        color: "#22C55E", fontSize: 10, fontWeight: 700,
                      }}>{item.badge}</div>
                    )}
                    {item.active && (
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 8px #22C55E", flexShrink: 0 }} />
                    )}
                  </div>
                ))}
              </div>
            ))}
          </nav>

          {/* Upgrade banner */}
          <div style={{ padding: "0 10px 10px" }}>
            <div style={{
              borderRadius: 12, padding: "12px 14px",
              background: "linear-gradient(135deg, rgba(34,197,94,0.12), rgba(22,163,74,0.06))",
              border: "1px solid rgba(34,197,94,0.2)",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <Sparkles size={14} color="#22C55E" />
                <span style={{ color: "#22C55E", fontSize: 11.5, fontWeight: 700 }}>Plano Premium</span>
              </div>
              <div style={{ color: "#64748B", fontSize: 10.5, lineHeight: 1.5 }}>Todos os recursos desbloqueados</div>
            </div>
          </div>

          {/* User footer */}
          <div style={{ padding: "10px 10px 14px", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
            <div style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "10px 12px", borderRadius: 12,
              background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)",
              cursor: "pointer",
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: "50%",
                background: "linear-gradient(135deg, #22C55E, #16A34A)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 13, fontWeight: 700, color: "#fff", flexShrink: 0,
              }}>A</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: "#F8FAFC", fontSize: 12.5, fontWeight: 600 }}>André George</div>
                <div style={{ color: "#22C55E", fontSize: 10.5 }}>Premium · Ativo</div>
              </div>
              <div style={{
                width: 26, height: 26, borderRadius: 8,
                background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.15)",
                display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
              }}>
                <LogOut size={12} color="#EF4444" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dark / Light preview note */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
        <div style={{ color: "#94A3B8", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 4 }}>Detalhes</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, width: 220 }}>
          {/* Active state */}
          <div style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: 16 }}>
            <div style={{ color: "#475569", fontSize: 10, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>Item ativo</div>
            <div style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "10px 12px", borderRadius: 10,
              background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)",
            }}>
              <LayoutDashboard size={16} color="#22C55E" />
              <span style={{ color: "#22C55E", fontSize: 13, fontWeight: 600, flex: 1 }}>Dashboard</span>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 8px #22C55E" }} />
            </div>
          </div>

          {/* Hover state */}
          <div style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: 16 }}>
            <div style={{ color: "#475569", fontSize: 10, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>Hover</div>
            <div style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "10px 12px", borderRadius: 10,
              background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
            }}>
              <Calendar size={16} color="#94A3B8" />
              <span style={{ color: "#94A3B8", fontSize: 13, flex: 1 }}>Agenda</span>
              <div style={{
                padding: "1px 7px", borderRadius: 20,
                background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.25)",
                color: "#22C55E", fontSize: 10, fontWeight: 700,
              }}>3</div>
            </div>
          </div>

          {/* Normal state */}
          <div style={{ background: "#111827", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: 16 }}>
            <div style={{ color: "#475569", fontSize: 10, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>Normal</div>
            <div style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "10px 12px", borderRadius: 10,
            }}>
              <DollarSign size={16} color="#475569" />
              <span style={{ color: "#64748B", fontSize: 13 }}>Financeiro</span>
              <ChevronRight size={12} color="#2D3F55" style={{ marginLeft: "auto" }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
