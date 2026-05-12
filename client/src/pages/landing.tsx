import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Scissors, Calendar, DollarSign, Users, Star, Shield, Clock, BarChart3, Eye, EyeOff, ArrowLeft, Mail, Zap, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

type AuthView = "login" | "register" | "forgot";

function AuthForms() {
  const [view, setView] = useState<AuthView>("login");
  const [showPassword, setShowPassword] = useState(false);
  const { login, register, isLoggingIn, isRegistering } = useAuth();
  const { toast } = useToast();

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({ email: "", password: "", firstName: "", lastName: "" });
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(loginForm);
    } catch (error: any) {
      const msg = error?.message || "Erro ao fazer login";
      let parsed = msg;
      try { parsed = JSON.parse(msg)?.message || msg; } catch {}
      toast({ title: parsed, variant: "destructive" });
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register(registerForm);
    } catch (error: any) {
      const msg = error?.message || "Erro ao criar conta";
      let parsed = msg;
      try { parsed = JSON.parse(msg)?.message || msg; } catch {}
      toast({ title: parsed, variant: "destructive" });
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await apiRequest("POST", "/api/auth/forgot-password", { email: forgotEmail });
      setForgotSent(true);
    } catch {
      toast({ title: "Erro ao processar solicitação", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.div
      className="w-full max-w-sm space-y-6"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/30">
          <Scissors className="w-7 h-7 text-primary-foreground" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight">
          {view === "login" && "Bem-vindo ao ManiControl"}
          {view === "register" && "Criar sua conta"}
          {view === "forgot" && "Recuperar senha"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {view === "login" && "Acesse sua conta para gerenciar seu salão"}
          {view === "register" && "Preencha os dados para começar"}
          {view === "forgot" && "Informe seu email para recuperar o acesso"}
        </p>
      </div>

      {view === "login" && (
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="login-email" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</Label>
            <Input
              id="login-email"
              type="email"
              placeholder="seu@email.com"
              value={loginForm.email}
              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              required
              className="rounded-xl h-11"
              data-testid="input-login-email"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="login-password" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Senha</Label>
              <button
                type="button"
                onClick={() => setView("forgot")}
                className="text-xs text-primary hover:text-primary/80 font-medium transition-colors"
                data-testid="link-forgot-password"
              >
                Esqueceu a senha?
              </button>
            </div>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Sua senha"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                required
                className="rounded-xl h-11 pr-10"
                data-testid="input-login-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <Button type="submit" size="lg" className="w-full rounded-xl h-11 font-semibold shadow-lg shadow-primary/25" disabled={isLoggingIn} data-testid="button-login-submit">
            {isLoggingIn ? "Entrando..." : "Entrar"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Não tem uma conta?{" "}
            <button
              type="button"
              onClick={() => setView("register")}
              className="text-primary hover:text-primary/80 font-semibold transition-colors"
              data-testid="link-go-register"
            >
              Criar conta gratuita
            </button>
          </p>
        </form>
      )}

      {view === "register" && (
        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="reg-first" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Nome</Label>
              <Input
                id="reg-first"
                placeholder="Seu nome"
                value={registerForm.firstName}
                onChange={(e) => setRegisterForm({ ...registerForm, firstName: e.target.value })}
                className="rounded-xl h-11"
                data-testid="input-register-firstname"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-last" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Sobrenome</Label>
              <Input
                id="reg-last"
                placeholder="Seu sobrenome"
                value={registerForm.lastName}
                onChange={(e) => setRegisterForm({ ...registerForm, lastName: e.target.value })}
                className="rounded-xl h-11"
                data-testid="input-register-lastname"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="reg-email" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</Label>
            <Input
              id="reg-email"
              type="email"
              placeholder="seu@email.com"
              value={registerForm.email}
              onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
              required
              className="rounded-xl h-11"
              data-testid="input-register-email"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="reg-password" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Senha</Label>
            <div className="relative">
              <Input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                placeholder="Mínimo 6 caracteres"
                value={registerForm.password}
                onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                required
                minLength={6}
                className="rounded-xl h-11 pr-10"
                data-testid="input-register-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <Button type="submit" size="lg" className="w-full rounded-xl h-11 font-semibold shadow-lg shadow-primary/25" disabled={isRegistering} data-testid="button-register-submit">
            {isRegistering ? "Criando conta..." : "Criar conta gratuita"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Já tem uma conta?{" "}
            <button
              type="button"
              onClick={() => setView("login")}
              className="text-primary hover:text-primary/80 font-semibold transition-colors"
              data-testid="link-go-login"
            >
              Fazer login
            </button>
          </p>
        </form>
      )}

      {view === "forgot" && (
        <>
          {forgotSent ? (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-primary/10 border border-primary/20 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto">
                  <Mail className="w-6 h-6 text-primary" />
                </div>
                <p className="text-sm font-semibold text-foreground">Email enviado com sucesso!</p>
                <p className="text-sm text-muted-foreground">
                  Se houver uma conta com o email <strong>{forgotEmail}</strong>, você receberá um link para redefinir sua senha. Verifique sua caixa de entrada e spam.
                </p>
              </div>
              <button
                type="button"
                onClick={() => { setView("login"); setForgotSent(false); setForgotEmail(""); }}
                className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground w-full transition-colors"
                data-testid="link-back-login"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Voltar ao login
              </button>
            </div>
          ) : (
            <form onSubmit={handleForgot} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="forgot-email" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</Label>
                <Input
                  id="forgot-email"
                  type="email"
                  placeholder="seu@email.com"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                  className="rounded-xl h-11"
                  data-testid="input-forgot-email"
                />
              </div>
              <Button type="submit" size="lg" className="w-full rounded-xl h-11 font-semibold" disabled={isSubmitting} data-testid="button-forgot-submit">
                {isSubmitting ? "Enviando..." : "Enviar link de recuperação"}
              </Button>
              <button
                type="button"
                onClick={() => { setView("login"); setForgotSent(false); }}
                className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground w-full transition-colors"
                data-testid="link-back-login"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Voltar ao login
              </button>
            </form>
          )}
        </>
      )}

      {(view === "login" || view === "register") && (
        <>
          <div className="space-y-2.5 pt-1">
            {[
              "Grátis para começar — sem cartão de crédito",
              "Configure em menos de 2 minutos",
              "Cancele quando quiser",
            ].map((text) => (
              <div key={text} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                {text}
              </div>
            ))}
          </div>

          <p className="text-center text-xs text-muted-foreground/60">
            Ao continuar, você concorda com nossos{" "}
            <span className="underline cursor-pointer hover:text-muted-foreground transition-colors">Termos de Uso</span> e{" "}
            <span className="underline cursor-pointer hover:text-muted-foreground transition-colors">Política de Privacidade</span>
          </p>
        </>
      )}
    </motion.div>
  );
}

export default function Landing() {
  const [billingInterval, setBillingInterval] = useState<"month" | "year">("month");

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
              <Scissors className="w-4.5 h-4.5 text-primary-foreground" style={{ width: 18, height: 18 }} />
            </div>
            <span className="text-lg font-bold tracking-tight">ManiControl</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-features">Recursos</a>
            <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-pricing">Planos</a>
          </div>
          <ThemeToggle />
        </div>
      </nav>

      {/* Hero / Auth Section */}
      <section className="pt-16 min-h-screen flex items-center">
        <div className="w-full grid lg:grid-cols-2 min-h-[calc(100vh-4rem)]">
          {/* Left - Marketing */}
          <div className="hidden lg:flex flex-col justify-center items-center p-12 bg-gradient-to-br from-primary/8 via-background to-background relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,hsl(142,71%,45%,0.08),transparent_60%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,hsl(199,89%,48%,0.05),transparent_60%)]" />
            <div className="relative z-10 max-w-md space-y-10">
              <div className="space-y-5">
                <motion.div
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-semibold"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <Zap className="w-3 h-3" />
                  N.1 em gestão de salões
                </motion.div>
                <motion.h1
                  className="text-4xl xl:text-5xl font-bold leading-tight tracking-tight"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.5 }}
                >
                  Gerencie seu salão com{" "}
                  <span className="text-primary">elegância</span>
                </motion.h1>
                <motion.p
                  className="text-muted-foreground leading-relaxed text-base"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.5 }}
                >
                  Controle agendamentos, clientes, pagamentos e comissões em um único lugar. Simples, moderno e feito para você.
                </motion.p>
              </div>

              <motion.div
                className="space-y-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.5 }}
              >
                {[
                  { icon: Calendar, title: "Agendamento Online", desc: "Seus clientes agendam 24h pelo celular", color: "bg-primary/15 text-primary" },
                  { icon: DollarSign, title: "Controle Financeiro", desc: "Receitas, despesas e lucro em tempo real", color: "bg-blue-500/15 text-blue-400" },
                  { icon: Users, title: "Gestão de Equipe", desc: "Comissões e desempenho de cada profissional", color: "bg-purple-500/15 text-purple-400" },
                ].map(({ icon: Icon, title, desc, color }, i) => (
                  <motion.div
                    key={title}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-card/60 border border-border/40 backdrop-blur-sm hover:border-border/80 transition-colors"
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.08, duration: 0.4 }}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>

              <motion.div
                className="flex flex-wrap items-center gap-6 text-xs text-muted-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-primary" /> Dados seguros</span>
                <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-primary" /> Suporte rápido</span>
                <span className="flex items-center gap-1.5"><BarChart3 className="w-3.5 h-3.5 text-primary" /> Relatórios completos</span>
              </motion.div>
            </div>
          </div>

          {/* Right - Auth Form */}
          <div className="flex flex-col justify-center items-center p-6 sm:p-12 bg-card/20">
            <AuthForms />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-4">
              <Star className="w-3 h-3" />
              Funcionalidades
            </div>
            <h2 className="text-3xl font-bold mb-3">Tudo que você precisa</h2>
            <p className="text-muted-foreground max-w-md mx-auto">Ferramentas completas para gerenciar seu salão de forma profissional.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Calendar, title: "Agendamento Inteligente", desc: "Calendário visual com bloqueio automático de horários e confirmações.", color: "bg-primary/15 text-primary" },
              { icon: Users, title: "Gestão de Clientes", desc: "Histórico completo de atendimentos, pagamentos e preferências.", color: "bg-blue-500/15 text-blue-400" },
              { icon: DollarSign, title: "Controle Financeiro", desc: "Pagamentos, despesas, comissões e relatórios detalhados.", color: "bg-purple-500/15 text-purple-400" },
              { icon: Scissors, title: "Serviços e Categorias", desc: "Cadastre serviços com preços, duração e profissionais vinculados.", color: "bg-orange-500/15 text-orange-400" },
              { icon: Star, title: "Ranking de Profissionais", desc: "Acompanhe desempenho, comissões e produtividade da equipe.", color: "bg-yellow-500/15 text-yellow-400" },
              { icon: BarChart3, title: "Relatórios Completos", desc: "Faturamento diário, mensal, lucro líquido e serviços mais vendidos.", color: "bg-teal-500/15 text-teal-400" },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07, duration: 0.4 }}
              >
                <Card className="p-6 border-border/50 hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5 transition-all duration-200 h-full">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${feature.color}`}>
                    <feature.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold mb-2 text-foreground">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-4 sm:px-6 bg-card/20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-semibold mb-4">
              <Zap className="w-3 h-3" />
              Planos
            </div>
            <h2 className="text-3xl font-bold mb-3">Preços simples e transparentes</h2>
            <p className="text-muted-foreground mb-8">Escolha o melhor para o seu negócio.</p>

            {/* Billing toggle */}
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-muted border border-border/50">
              <button
                onClick={() => setBillingInterval("month")}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  billingInterval === "month"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid="button-billing-monthly"
              >
                Mensal
              </button>
              <button
                onClick={() => setBillingInterval("year")}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                  billingInterval === "year"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                data-testid="button-billing-yearly"
              >
                Anual
                <Badge className="bg-primary/15 text-primary border-0 text-[10px] px-1.5 py-0 font-semibold">
                  -49%
                </Badge>
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-5">
            {[
              {
                name: "Básico",
                monthlyPrice: null,
                annualPrice: null,
                label: "Grátis",
                features: ["1 Profissional", "50 Clientes", "Agendamentos básicos", "Relatórios simples"],
                highlight: false,
              },
              {
                name: "Profissional",
                monthlyPrice: 49,
                annualPrice: 297.90,
                annualMonthly: 24.83,
                features: ["5 Profissionais", "500 Clientes", "Controle financeiro", "Relatórios completos", "Suporte prioritário"],
                highlight: true,
              },
              {
                name: "Premium",
                monthlyPrice: 99,
                annualPrice: 790.90,
                annualMonthly: 65.91,
                features: ["Profissionais ilimitados", "Clientes ilimitados", "Suporte VIP 24h", "Todas as funcionalidades", "API e integrações"],
                highlight: false,
              },
            ].map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.4 }}
              >
                <Card className={`p-6 flex flex-col h-full relative ${plan.highlight ? "border-primary/50 bg-primary/5 shadow-xl shadow-primary/10" : "border-border/50"}`}>
                  {plan.highlight && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-bold whitespace-nowrap">
                      Mais Popular
                    </div>
                  )}
                  <h3 className="font-bold text-lg text-foreground">{plan.name}</h3>

                  <div className="my-4 min-h-[4rem]">
                    {plan.label ? (
                      <span className="text-3xl font-bold text-foreground">Grátis</span>
                    ) : billingInterval === "month" ? (
                      <>
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-bold text-foreground">
                            R$ {plan.monthlyPrice?.toFixed(2).replace(".", ",")}
                          </span>
                          <span className="text-sm text-muted-foreground">/mês</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-bold text-foreground">
                            R$ {plan.annualMonthly?.toFixed(2).replace(".", ",")}
                          </span>
                          <span className="text-sm text-muted-foreground">/mês</span>
                        </div>
                        <p className="text-xs text-primary font-medium mt-1">
                          R$ {plan.annualPrice?.toFixed(2).replace(".", ",")} cobrado anualmente
                        </p>
                      </>
                    )}
                  </div>

                  <ul className="space-y-2.5 mb-6 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="text-sm text-muted-foreground flex items-center gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <a href="#top">
                    <Button
                      variant={plan.highlight ? "default" : "outline"}
                      className="w-full rounded-xl"
                      data-testid={`button-plan-${plan.name.toLowerCase()}`}
                    >
                      {plan.label ? "Começar grátis" : "Começar teste grátis"}
                    </Button>
                  </a>
                </Card>
              </motion.div>
            ))}
          </div>

          {billingInterval === "year" && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center text-xs text-muted-foreground mt-6"
            >
              Plano anual cobrado à vista · Cancele a qualquer momento
            </motion.p>
          )}
        </div>
      </section>

      <footer className="py-8 px-4 sm:px-6 border-t border-border/50">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center">
              <Scissors className="w-3.5 h-3.5 text-primary" />
            </div>
            <span className="font-semibold text-foreground">ManiControl</span>
          </div>
          <span>&copy; 2026 ManiControl. Todos os direitos reservados.</span>
        </div>
      </footer>
    </div>
  );
}
