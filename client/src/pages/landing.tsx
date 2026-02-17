import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Scissors, Calendar, DollarSign, Users, ArrowRight, Star, Shield, Clock, BarChart3, Eye, EyeOff, ArrowLeft, Mail } from "lucide-react";

type AuthView = "login" | "register" | "forgot" | "reset";

function AuthForms() {
  const [view, setView] = useState<AuthView>("login");
  const [showPassword, setShowPassword] = useState(false);
  const { login, register, isLoggingIn, isRegistering } = useAuth();
  const { toast } = useToast();

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({ email: "", password: "", firstName: "", lastName: "" });
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetForm, setResetForm] = useState({ token: "", password: "", confirmPassword: "" });
  const [forgotSent, setForgotSent] = useState(false);
  const [resetToken, setResetToken] = useState("");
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
      const res = await apiRequest("POST", "/api/auth/forgot-password", { email: forgotEmail });
      const data = await res.json();
      if (data.resetToken) {
        setResetToken(data.resetToken);
        setResetForm({ ...resetForm, token: data.resetToken });
        setView("reset");
        toast({ title: "Token de recuperacao gerado. Redefina sua senha abaixo." });
      } else {
        setForgotSent(true);
        toast({ title: "Se o email existir, voce podera redefinir sua senha." });
      }
    } catch {
      toast({ title: "Erro ao processar solicitacao", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resetForm.password !== resetForm.confirmPassword) {
      toast({ title: "As senhas nao coincidem", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await apiRequest("POST", "/api/auth/reset-password", {
        token: resetForm.token || resetToken,
        password: resetForm.password,
      });
      const data = await res.json();
      toast({ title: data.message || "Senha redefinida com sucesso" });
      setView("login");
    } catch (error: any) {
      const msg = error?.message || "Erro ao redefinir senha";
      let parsed = msg;
      try { parsed = JSON.parse(msg)?.message || msg; } catch {}
      toast({ title: parsed, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-sm space-y-6">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-md bg-primary flex items-center justify-center mx-auto mb-4">
          <Scissors className="w-7 h-7 text-primary-foreground" />
        </div>
        <h2 className="font-serif text-2xl font-bold tracking-tight">
          {view === "login" && "Bem-vindo ao ManiControl"}
          {view === "register" && "Criar sua conta"}
          {view === "forgot" && "Recuperar senha"}
          {view === "reset" && "Redefinir senha"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {view === "login" && "Acesse sua conta para gerenciar seu salao"}
          {view === "register" && "Preencha os dados para comecar"}
          {view === "forgot" && "Informe seu email para recuperar o acesso"}
          {view === "reset" && "Defina sua nova senha"}
        </p>
      </div>

      {view === "login" && (
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              type="email"
              placeholder="seu@email.com"
              value={loginForm.email}
              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              required
              data-testid="input-login-email"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="login-password">Senha</Label>
              <button
                type="button"
                onClick={() => setView("forgot")}
                className="text-xs text-primary hover:underline"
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
                data-testid="input-login-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={isLoggingIn} data-testid="button-login-submit">
            {isLoggingIn ? "Entrando..." : "Entrar"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Nao tem uma conta?{" "}
            <button
              type="button"
              onClick={() => setView("register")}
              className="text-primary hover:underline font-medium"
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
            <div className="space-y-2">
              <Label htmlFor="reg-first">Nome</Label>
              <Input
                id="reg-first"
                placeholder="Seu nome"
                value={registerForm.firstName}
                onChange={(e) => setRegisterForm({ ...registerForm, firstName: e.target.value })}
                data-testid="input-register-firstname"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-last">Sobrenome</Label>
              <Input
                id="reg-last"
                placeholder="Seu sobrenome"
                value={registerForm.lastName}
                onChange={(e) => setRegisterForm({ ...registerForm, lastName: e.target.value })}
                data-testid="input-register-lastname"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reg-email">Email</Label>
            <Input
              id="reg-email"
              type="email"
              placeholder="seu@email.com"
              value={registerForm.email}
              onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
              required
              data-testid="input-register-email"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="reg-password">Senha</Label>
            <div className="relative">
              <Input
                id="reg-password"
                type={showPassword ? "text" : "password"}
                placeholder="Minimo 6 caracteres"
                value={registerForm.password}
                onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                required
                minLength={6}
                data-testid="input-register-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={isRegistering} data-testid="button-register-submit">
            {isRegistering ? "Criando conta..." : "Criar conta gratuita"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Ja tem uma conta?{" "}
            <button
              type="button"
              onClick={() => setView("login")}
              className="text-primary hover:underline font-medium"
              data-testid="link-go-login"
            >
              Fazer login
            </button>
          </p>
        </form>
      )}

      {view === "forgot" && (
        <form onSubmit={handleForgot} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="forgot-email">Email</Label>
            <Input
              id="forgot-email"
              type="email"
              placeholder="seu@email.com"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              required
              data-testid="input-forgot-email"
            />
          </div>
          {forgotSent && (
            <div className="p-3 rounded-md bg-green-500/10 text-green-700 dark:text-green-400 text-sm flex items-start gap-2">
              <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>Se o email existir no sistema, voce podera redefinir sua senha.</span>
            </div>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting} data-testid="button-forgot-submit">
            {isSubmitting ? "Enviando..." : "Recuperar senha"}
          </Button>
          <button
            type="button"
            onClick={() => { setView("login"); setForgotSent(false); }}
            className="flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-foreground w-full"
            data-testid="link-back-login"
          >
            <ArrowLeft className="w-3 h-3" /> Voltar ao login
          </button>
        </form>
      )}

      {view === "reset" && (
        <form onSubmit={handleReset} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reset-password">Nova senha</Label>
            <div className="relative">
              <Input
                id="reset-password"
                type={showPassword ? "text" : "password"}
                placeholder="Minimo 6 caracteres"
                value={resetForm.password}
                onChange={(e) => setResetForm({ ...resetForm, password: e.target.value })}
                required
                minLength={6}
                data-testid="input-reset-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reset-confirm">Confirmar nova senha</Label>
            <Input
              id="reset-confirm"
              type={showPassword ? "text" : "password"}
              placeholder="Repita a nova senha"
              value={resetForm.confirmPassword}
              onChange={(e) => setResetForm({ ...resetForm, confirmPassword: e.target.value })}
              required
              minLength={6}
              data-testid="input-reset-confirm"
            />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting} data-testid="button-reset-submit">
            {isSubmitting ? "Redefinindo..." : "Redefinir senha"}
          </Button>
          <button
            type="button"
            onClick={() => setView("login")}
            className="flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-foreground w-full"
            data-testid="link-back-login-from-reset"
          >
            <ArrowLeft className="w-3 h-3" /> Voltar ao login
          </button>
        </form>
      )}

      {(view === "login" || view === "register") && (
        <>
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
              Gratis para comecar - sem cartao de credito
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
              Configure em menos de 2 minutos
            </div>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
              Cancele quando quiser
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            Ao continuar, voce concorda com nossos{" "}
            <span className="underline cursor-pointer">Termos de Uso</span> e{" "}
            <span className="underline cursor-pointer">Politica de Privacidade</span>
          </p>
        </>
      )}
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/80 border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Scissors className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-serif text-xl font-semibold tracking-tight">ManiControl</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-features">Recursos</a>
            <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-pricing">Planos</a>
          </div>
          <ThemeToggle />
        </div>
      </nav>

      <section className="pt-16 min-h-screen flex items-center">
        <div className="w-full grid lg:grid-cols-2 min-h-[calc(100vh-4rem)]">
          <div className="hidden lg:flex flex-col justify-center items-center p-12 bg-primary/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
            <div className="relative z-10 max-w-md space-y-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-primary/10 text-primary text-sm font-medium">
                  <Star className="w-3 h-3" />
                  N.1 em gestao de saloes
                </div>
                <h1 className="font-serif text-4xl xl:text-5xl font-bold leading-tight tracking-tight">
                  Gerencie seu salao com{" "}
                  <span className="text-primary">elegancia</span>
                </h1>
                <p className="text-muted-foreground leading-relaxed">
                  Controle agendamentos, clientes, pagamentos e comissoes em um unico lugar. Simples, moderno e feito para voce.
                </p>
              </div>

              <div className="space-y-3">
                <Card className="p-4 bg-background/80 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Calendar className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Agendamento Online</p>
                      <p className="text-xs text-muted-foreground">Seus clientes agendam 24h pelo celular</p>
                    </div>
                  </div>
                </Card>
                <Card className="p-4 bg-background/80 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-md bg-green-500/10 flex items-center justify-center flex-shrink-0">
                      <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Controle Financeiro</p>
                      <p className="text-xs text-muted-foreground">Receitas, despesas e lucro em tempo real</p>
                    </div>
                  </div>
                </Card>
                <Card className="p-4 bg-background/80 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-md bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                      <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Gestao de Equipe</p>
                      <p className="text-xs text-muted-foreground">Comissoes e desempenho de cada profissional</p>
                    </div>
                  </div>
                </Card>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-green-500" />
                  Dados seguros
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-green-500" />
                  Suporte rapido
                </span>
                <span className="flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-green-500" />
                  Relatorios completos
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center items-center p-6 sm:p-12">
            <AuthForms />
          </div>
        </div>
      </section>

      <section id="features" className="py-20 px-4 sm:px-6 bg-card/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold mb-3">Tudo que voce precisa</h2>
            <p className="text-muted-foreground max-w-md mx-auto">Ferramentas completas para gerenciar seu salao de forma profissional.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Calendar, title: "Agendamento Inteligente", desc: "Calendario visual com bloqueio automatico de horarios e confirmacoes." },
              { icon: Users, title: "Gestao de Clientes", desc: "Historico completo de atendimentos, pagamentos e preferencias." },
              { icon: DollarSign, title: "Controle Financeiro", desc: "Pagamentos, despesas, comissoes e relatorios detalhados." },
              { icon: Scissors, title: "Servicos e Categorias", desc: "Cadastre servicos com precos, duracao e profissionais vinculados." },
              { icon: Star, title: "Ranking de Profissionais", desc: "Acompanhe desempenho, comissoes e produtividade da equipe." },
              { icon: BarChart3, title: "Relatorios Completos", desc: "Faturamento diario, mensal, lucro liquido e servicos mais vendidos." },
            ].map((feature) => (
              <Card key={feature.title} className="p-6 hover-elevate">
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="pricing" className="py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold mb-3">Planos simples</h2>
            <p className="text-muted-foreground">Escolha o melhor para o seu negocio.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {[
              { name: "Basico", price: "Gratis", features: ["1 Profissional", "50 Clientes", "Agendamentos", "Relatorios basicos"] },
              { name: "Profissional", price: "R$ 49/mes", features: ["5 Profissionais", "500 Clientes", "Controle financeiro", "Relatorios completos"], highlight: true },
              { name: "Premium", price: "R$ 99/mes", features: ["Profissionais ilimitados", "Clientes ilimitados", "Suporte prioritario", "Todas as funcionalidades"] },
            ].map((plan) => (
              <Card key={plan.name} className={`p-6 flex flex-col ${plan.highlight ? "ring-2 ring-primary" : ""}`}>
                <h3 className="font-semibold text-lg">{plan.name}</h3>
                <div className="my-4">
                  <span className="text-3xl font-bold">{plan.price}</span>
                </div>
                <ul className="space-y-2 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="text-sm text-muted-foreground flex items-center gap-2">
                      <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <a href="#top">
                  <Button variant={plan.highlight ? "default" : "outline"} className="w-full" data-testid={`button-plan-${plan.name.toLowerCase()}`}>
                    Comecar
                  </Button>
                </a>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <footer className="py-8 px-4 sm:px-6 border-t">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
          <span>&copy; 2026 ManiControl. Todos os direitos reservados.</span>
        </div>
      </footer>
    </div>
  );
}
