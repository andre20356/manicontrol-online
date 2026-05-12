import { LayoutDashboard, Users, Sparkles, UserCheck, Calendar, DollarSign, Receipt, LogOut, Crown, Scissors } from "lucide-react";
import { useLocation, Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { motion } from "framer-motion";

const menuItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Agendamentos", url: "/appointments", icon: Calendar },
  { title: "Clientes", url: "/clients", icon: Users },
  { title: "Serviços", url: "/services", icon: Sparkles },
  { title: "Profissionais", url: "/professionals", icon: UserCheck },
  { title: "Financeiro", url: "/finances", icon: DollarSign },
  { title: "Despesas", url: "/expenses", icon: Receipt },
  { title: "Planos", url: "/planos", icon: Crown },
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

  return (
    <aside className="w-64 flex-shrink-0 flex flex-col h-screen bg-sidebar border-r border-sidebar-border">
      {/* Logo */}
      <div className="p-5 border-b border-sidebar-border flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/30">
            <Scissors className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <span className="text-white font-bold text-base tracking-tight">ManiControl</span>
            <p className="text-xs text-sidebar-foreground/60">Gestão de Salão</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 overflow-y-auto">
        <p className="text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-widest mb-3 px-2">Menu</p>
        <ul className="space-y-0.5">
          {menuItems.map((item) => {
            const isActive = location === item.url;
            return (
              <li key={item.title}>
                <Link href={item.url} onClick={onNavigate}>
                  <div
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 group ${
                      isActive
                        ? "bg-primary/15 text-primary"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-white"
                    }`}
                    data-testid={`nav-${item.url.replace("/", "") || "dashboard"}`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors ${
                      isActive
                        ? "bg-primary/20 text-primary"
                        : "text-sidebar-foreground/60 group-hover:text-white"
                    }`}>
                      <item.icon className="w-4 h-4" />
                    </div>
                    <span className={`text-sm font-medium ${isActive ? "text-primary" : ""}`}>{item.title}</span>
                    {isActive && (
                      <motion.div
                        layoutId="active-indicator"
                        className="ml-auto w-1.5 h-1.5 rounded-full bg-primary"
                      />
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-sidebar-border flex-shrink-0">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-sidebar-accent transition-colors">
          <Avatar className="w-9 h-9 flex-shrink-0">
            <AvatarFallback className="text-xs bg-primary/20 text-primary font-semibold">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{fullName}</p>
            <p className="text-xs text-sidebar-foreground/50 truncate">{user?.email || ""}</p>
          </div>
          <button
            onClick={() => logout()}
            className="p-1.5 rounded-lg text-sidebar-foreground/40 hover:text-red-400 hover:bg-red-500/10 transition-colors flex-shrink-0"
            data-testid="button-logout"
            title="Sair"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
