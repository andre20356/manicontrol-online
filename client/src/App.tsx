import { Switch, Route } from "wouter";
import { useState } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/use-auth";
import { AppSidebar } from "@/components/app-sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, Menu, Scissors, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Clients from "@/pages/clients";
import Services from "@/pages/services";
import Professionals from "@/pages/professionals";
import Appointments from "@/pages/appointments";
import Finances from "@/pages/finances";
import Expenses from "@/pages/expenses";
import PublicBooking from "@/pages/booking";
import Planos from "@/pages/planos";
import ResetPassword from "@/pages/reset-password";

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

function AuthenticatedRouter() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/clients" component={Clients} />
      <Route path="/services" component={Services} />
      <Route path="/professionals" component={Professionals} />
      <Route path="/appointments" component={Appointments} />
      <Route path="/finances" component={Finances} />
      <Route path="/expenses" component={Expenses} />
      <Route path="/planos" component={Planos} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AuthenticatedLayout() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const firstName = user?.firstName || "Usuário";
  const initials = user
    ? `${(user.firstName || "")[0] || ""}${(user.lastName || "")[0] || ""}`.toUpperCase() || "U"
    : "U";

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-shrink-0">
        <AppSidebar onNavigate={() => {}} />
      </div>

      {/* Mobile drawer overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="backdrop"
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              key="drawer"
              className="fixed inset-y-0 left-0 z-50 w-[220px] md:hidden"
              initial={{ x: -220 }}
              animate={{ x: 0 }}
              exit={{ x: -220 }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
            >
              <AppSidebar onNavigate={() => setMobileOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Topbar */}
        <header
          className="flex items-center gap-3 px-5 py-3 border-b border-white/[0.05] sticky top-0 z-40 flex-shrink-0"
          style={{ background: "rgba(11,17,32,0.85)", backdropFilter: "blur(12px)" }}
        >
          {/* Mobile hamburger */}
          <button
            className="md:hidden w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-white/[0.05] transition-colors"
            onClick={() => setMobileOpen(true)}
            data-testid="button-mobile-menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Mobile logo */}
          <div className="md:hidden flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <Scissors className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-bold tracking-tight text-white">ManiControl</span>
          </div>

          {/* Desktop greeting */}
          <div className="hidden md:block flex-1">
            <p className="text-[17px] font-bold text-foreground leading-tight" data-testid="text-topbar-greeting">
              {getGreeting()}, {firstName} 👋
            </p>
            <p className="text-[12px] text-muted-foreground capitalize leading-none mt-0.5">
              {new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>

          <div className="flex-1 md:flex-none" />

          {/* Search — desktop */}
          <div
            className="hidden md:flex items-center gap-2 px-3 py-2 rounded-[10px] w-48 cursor-text"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <Search className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <span className="text-[13px] text-muted-foreground">Buscar...</span>
          </div>

          {/* Live badge */}
          <div
            className="hidden md:flex items-center gap-1.5 rounded-full px-3 py-1.5"
            style={{ background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.25)" }}
          >
            <div
              className="w-1.5 h-1.5 rounded-full bg-primary"
              style={{ boxShadow: "0 0 6px #22C55E" }}
            />
            <span className="text-[12px] font-semibold text-primary">Ao vivo</span>
          </div>

          {/* Notifications */}
          <button
            className="w-9 h-9 rounded-[10px] flex items-center justify-center relative transition-colors"
            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
            data-testid="button-notifications"
          >
            <Bell className="w-4 h-4 text-muted-foreground" />
            <span
              className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-primary"
              style={{ border: "1.5px solid hsl(var(--background))" }}
            />
          </button>

          {/* Theme toggle */}
          <ThemeToggle />

          {/* Avatar */}
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-[13px] font-bold text-white cursor-pointer"
            style={{ background: "linear-gradient(135deg, #22C55E, #16A34A)" }}
            data-testid="avatar-user"
          >
            {initials}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <AuthenticatedRouter />
        </main>
      </div>
    </div>
  );
}

function AppContent() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto"
            style={{ background: "linear-gradient(135deg, #22C55E, #16A34A)", boxShadow: "0 0 20px rgba(34,197,94,0.3)" }}
          >
            <Scissors className="w-6 h-6 text-white" />
          </div>
          <Skeleton className="w-32 h-3 mx-auto rounded-full" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Landing />;
  }

  return <AuthenticatedLayout />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Switch>
            <Route path="/book/:userId" component={PublicBooking} />
            <Route path="/reset-password" component={ResetPassword} />
            <Route><AppContent /></Route>
          </Switch>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
