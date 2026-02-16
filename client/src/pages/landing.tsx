import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, Calendar, DollarSign, Users, ArrowRight, Star } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/80 border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-serif text-xl font-semibold tracking-tight">ManiControl</span>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-features">Recursos</a>
            <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-pricing">Planos</a>
          </div>
          <a href="/api/login">
            <Button data-testid="button-login">Entrar</Button>
          </a>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-primary/10 text-primary text-sm font-medium">
              <Star className="w-3 h-3" />
              Sistema profissional para saloes
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
              Gerencie seu salao com{" "}
              <span className="text-primary">elegancia</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
              Controle agendamentos, clientes, pagamentos e comissoes em um unico lugar. Simples, moderno e feito para voce.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a href="/api/login">
                <Button size="lg" data-testid="button-get-started">
                  Comecar agora <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-2">
              <span className="flex items-center gap-1">
                <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                Gratuito para comecar
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-3 h-3 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                Sem cartao de credito
              </span>
            </div>
          </div>
          <div className="hidden lg:block relative">
            <div className="w-full aspect-square rounded-md bg-gradient-to-br from-primary/20 via-primary/5 to-accent flex items-center justify-center">
              <div className="space-y-4 p-8 w-full max-w-sm">
                <Card className="p-4 bg-background/80 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center"><Calendar className="w-5 h-5 text-primary" /></div>
                    <div>
                      <p className="text-sm font-medium">12 agendamentos hoje</p>
                      <p className="text-xs text-muted-foreground">3 confirmados</p>
                    </div>
                  </div>
                </Card>
                <Card className="p-4 bg-background/80 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-md bg-green-500/10 flex items-center justify-center"><DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" /></div>
                    <div>
                      <p className="text-sm font-medium">R$ 2.450,00</p>
                      <p className="text-xs text-muted-foreground">Faturamento do dia</p>
                    </div>
                  </div>
                </Card>
                <Card className="p-4 bg-background/80 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-md bg-purple-500/10 flex items-center justify-center"><Users className="w-5 h-5 text-purple-600 dark:text-purple-400" /></div>
                    <div>
                      <p className="text-sm font-medium">348 clientes</p>
                      <p className="text-xs text-muted-foreground">+12 este mes</p>
                    </div>
                  </div>
                </Card>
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
              { icon: ArrowRight, title: "Relatorios Completos", desc: "Faturamento diario, mensal, lucro liquido e servicos mais vendidos." },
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
