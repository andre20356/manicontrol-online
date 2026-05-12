import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/use-auth";
import { AppSidebar } from "@/components/app-sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, Scissors } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  const initials = user
    ? `${(user.firstName || "")[0] || ""}${(user.lastName || "")[0] || ""}`.toUpperCase() || "U"
    : "U";
  const firstName = user?.firstName || "Usuário";

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <AppSidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="flex items-center justify-between gap-4 px-6 py-3 border-b border-border bg-background/80 backdrop-blur-xl sticky top-0 z-40 flex-shrink-0">
          <div>
            <p className="text-sm text-muted-foreground">{getGreeting()},</p>
            <h2 className="text-base font-semibold text-foreground leading-tight" data-testid="text-topbar-greeting">{firstName} 👋</h2>
          </div>
          <div className="flex items-center gap-2">
            <button className="w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors relative" data-testid="button-notifications">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-primary"></span>
            </button>
            <ThemeToggle />
            <Avatar className="w-9 h-9 cursor-pointer flex-shrink-0">
              <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">{initials}</AvatarFallback>
            </Avatar>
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
          <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto">
            <Scissors className="w-6 h-6 text-primary" />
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
