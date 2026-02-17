import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Sparkles, Calendar, DollarSign, Users, ArrowRight, Star, Shield, Clock, BarChart3, Scissors } from "lucide-react";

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
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <a href="/api/login">
              <Button data-testid="button-login-nav">Entrar</Button>
            </a>
          </div>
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
            <div className="w-full max-w-sm space-y-8">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-md bg-primary flex items-center justify-center mx-auto mb-4">
                  <Scissors className="w-7 h-7 text-primary-foreground" />
                </div>
                <h2 className="font-serif text-2xl font-bold tracking-tight">Bem-vindo ao ManiControl</h2>
                <p className="text-sm text-muted-foreground">
                  Acesse sua conta para gerenciar seu salao
                </p>
              </div>

              <div className="space-y-4">
                <a href="/api/login" className="block">
                  <Button size="lg" className="w-full" data-testid="button-login-main">
                    <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" fill="currentColor"/>
                    </svg>
                    Entrar com sua conta
                  </Button>
                </a>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">ou</span>
                  </div>
                </div>

                <a href="/api/login" className="block">
                  <Button variant="outline" size="lg" className="w-full" data-testid="button-create-account">
                    Criar conta gratuita
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </a>
              </div>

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

              <p className="text-center text-xs text-muted-foreground pt-4">
                Ao continuar, voce concorda com nossos{" "}
                <span className="underline cursor-pointer">Termos de Uso</span> e{" "}
                <span className="underline cursor-pointer">Politica de Privacidade</span>
              </p>

              <div className="lg:hidden pt-4">
                <p className="text-xs text-center text-muted-foreground mb-3">Confiado por saloes em todo o Brasil</p>
                <div className="flex justify-center gap-6 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-green-500" />
                    Seguro
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-green-500" />
                    Rapido
                  </span>
                  <span className="flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5 text-green-500" />
                    Completo
                  </span>
                </div>
              </div>
            </div>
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
              { icon: Sparkles, title: "Servicos e Categorias", desc: "Cadastre servicos com precos, duracao e profissionais vinculados." },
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
                <a href="/api/login">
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
