import { LayoutDashboard, Users, Sparkles, UserCheck, Calendar, DollarSign, Receipt, LogOut, Crown, Scissors, BarChart2, Settings } from "lucide-react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";

const navGroups = [
  {
    label: "PRINCIPAL",
    items: [
      { title: "Dashboard", url: "/", icon: LayoutDashboard },
      { title: "Agenda", url: "/appointments", icon: Calendar },
      { title: "Clientes", url: "/clients", icon: Users },
    ],
  },
  {
    label: "GESTÃO",
    items: [
      { title: "Serviços", url: "/services", icon: Sparkles },
      { title: "Profissionais", url: "/professionals", icon: UserCheck },
      { title: "Financeiro", url: "/finances", icon: DollarSign },
      { title: "Despesas", url: "/expenses", icon: Receipt },
    ],
  },
  {
    label: "CONTA",
    items: [
      { title: "Assinatura", url: "/planos", icon: Crown },
    ],
  },
];

interface AppSidebarProps {
  onNavigate?: () => void;
}

export function AppSidebar({ onNavigate }: AppSidebarProps) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const initials = user
    ? `${(user.firstName || "")[0] || ""}${(user.lastName || "")[0] || ""}`.toUpperCase() || "U"
    : "U";

  const fullName = user ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Usuário" : "Usuário";

  const planLabel = user?.abacatepaySubscriptionTier
    ? user.abacatepaySubscriptionTier.charAt(0).toUpperCase() + user.abacatepaySubscriptionTier.slice(1)
    : "Gratuito";

  return (
    <aside className="w-[220px] flex-shrink-0 flex flex-col h-screen border-r border-white/[0.06] bg-sidebar">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/[0.05] flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-primary to-green-700 flex items-center justify-center flex-shrink-0"
            style={{ boxShadow: "0 0 16px rgba(34,197,94,0.35)" }}>
            <Scissors className="w-4 h-4 text-white" />
          </div>
          <div className="flex items-baseline gap-0">
            <span className="text-white font-bold text-[15px] tracking-tight">Mani</span>
            <span className="text-primary font-bold text-[15px] tracking-tight">Control</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2.5 py-4 overflow-y-auto space-y-4">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="text-[9.5px] font-bold tracking-[1.2px] text-sidebar-foreground/25 uppercase px-2.5 mb-1.5">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = location === item.url;
                return (
                  <li key={item.title}>
                    <Link href={item.url} onClick={onNavigate}>
                      <div
                        className={`flex items-center gap-2.5 px-3 py-[9px] rounded-[10px] cursor-pointer transition-all duration-150 group ${
                          isActive
                            ? "bg-primary/10 border border-primary/20"
                            : "border border-transparent hover:bg-white/[0.04]"
                        }`}
                        data-testid={`nav-${item.url.replace("/", "") || "dashboard"}`}
                        style={isActive ? { boxShadow: "0 0 12px rgba(34,197,94,0.08)" } : {}}
                      >
                        <item.icon
                          className={`w-4 h-4 flex-shrink-0 transition-colors ${
                            isActive ? "text-primary" : "text-sidebar-foreground/40 group-hover:text-sidebar-foreground/70"
                          }`}
                        />
                        <span className={`text-[13px] transition-colors ${
                          isActive ? "text-primary font-semibold" : "text-sidebar-foreground/60 group-hover:text-sidebar-foreground/90 font-normal"
                        }`}>
                          {item.title}
                        </span>
                        {isActive && (
                          <motion.div
                            layoutId="active-dot"
                            className="ml-auto w-[6px] h-[6px] rounded-full bg-primary flex-shrink-0"
                            style={{ boxShadow: "0 0 8px #22C55E" }}
                          />
                        )}
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Plan badge */}
      <div className="px-2.5 pb-2">
        <div className="rounded-xl px-3.5 py-3 border border-primary/20"
          style={{ background: "linear-gradient(135deg, rgba(34,197,94,0.1), rgba(22,163,74,0.05))" }}>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="text-primary text-[11.5px] font-bold">Plano {planLabel}</span>
          </div>
          <p className="text-sidebar-foreground/40 text-[10.5px]">
            {planLabel === "Gratuito" ? "Faça upgrade para mais recursos" : "Todos os recursos desbloqueados"}
          </p>
        </div>
      </div>

      {/* User Footer */}
      <div className="px-2.5 pb-3.5 pt-2 border-t border-white/[0.05] flex-shrink-0">
        <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-green-700 flex items-center justify-center flex-shrink-0 text-[13px] font-bold text-white">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12.5px] font-semibold text-white truncate">{fullName}</p>
            <p className="text-[10.5px] text-primary truncate">{planLabel} · Ativo</p>
          </div>
          <button
            onClick={() => logout()}
            className="w-[26px] h-[26px] rounded-lg flex items-center justify-center flex-shrink-0 transition-colors hover:bg-red-500/15"
            style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.15)" }}
            data-testid="button-logout"
            title="Sair"
          >
            <LogOut className="w-3 h-3 text-red-400" />
          </button>
        </div>
      </div>
    </aside>
  );
}
