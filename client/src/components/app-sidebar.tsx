import { LayoutDashboard, Users, Sparkles, UserCheck, Calendar, DollarSign, Receipt, LogOut, Crown, Scissors } from "lucide-react";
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
    <aside className="w-[220px] flex-shrink-0 flex flex-col h-screen bg-sidebar border-r border-sidebar-border">
      {/* Logo */}
      <div className="px-5 py-[18px] border-b border-sidebar-border flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
            <Scissors className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <div className="flex items-baseline">
            <span className="text-foreground font-semibold text-[14.5px] tracking-tight">Mani</span>
            <span className="text-primary font-semibold text-[14.5px] tracking-tight">Control</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2.5 py-4 overflow-y-auto space-y-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="text-[9px] font-semibold tracking-[1.4px] text-sidebar-foreground/30 uppercase px-2.5 mb-1">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = location === item.url;
                return (
                  <li key={item.title}>
                    <Link href={item.url} onClick={onNavigate}>
                      <div
                        className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg cursor-pointer transition-all duration-150 group ${
                          isActive
                            ? "bg-primary/10 border border-primary/15"
                            : "border border-transparent hover:bg-white/[0.03] hover:border-white/[0.04]"
                        }`}
                        data-testid={`nav-${item.url.replace("/", "") || "dashboard"}`}
                      >
                        <item.icon
                          className={`w-[15px] h-[15px] flex-shrink-0 transition-colors ${
                            isActive
                              ? "text-primary"
                              : "text-sidebar-foreground/40 group-hover:text-sidebar-foreground/60"
                          }`}
                        />
                        <span className={`text-[13px] transition-colors ${
                          isActive
                            ? "text-primary font-medium"
                            : "text-sidebar-foreground/55 group-hover:text-sidebar-foreground/80"
                        }`}>
                          {item.title}
                        </span>
                        {isActive && (
                          <motion.div
                            layoutId="active-dot"
                            className="ml-auto w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0"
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
      <div className="px-2.5 pb-2.5">
        <div className="rounded-lg px-3 py-2.5 bg-primary/[0.07] border border-primary/[0.12]">
          <div className="flex items-center gap-1.5 mb-0.5">
            <Sparkles className="w-3 h-3 text-primary" />
            <span className="text-primary text-[11px] font-medium">Plano {planLabel}</span>
          </div>
          <p className="text-sidebar-foreground/40 text-[10px] leading-relaxed">
            {planLabel === "Gratuito" ? "Faça upgrade para mais recursos" : "Todos os recursos desbloqueados"}
          </p>
        </div>
      </div>

      {/* User Footer */}
      <div className="px-2.5 pb-3 pt-2 border-t border-sidebar-border flex-shrink-0">
        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-white/[0.03] transition-colors cursor-pointer group">
          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 text-[11px] font-semibold text-primary">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[12px] font-medium text-foreground/90 truncate">{fullName}</p>
            <p className="text-[10px] text-primary/70 truncate">{planLabel}</p>
          </div>
          <button
            onClick={() => logout()}
            className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-sidebar-foreground/30 hover:text-red-400/80 hover:bg-red-500/10 transition-all flex-shrink-0"
            data-testid="button-logout"
            title="Sair"
          >
            <LogOut className="w-3 h-3" />
          </button>
        </div>
      </div>
    </aside>
  );
}
