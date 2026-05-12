import React from "react";
import { motion } from "framer-motion";
import {
  Scissors,
  CheckCircle2,
  CalendarDays,
  Wallet,
  Users,
  BarChart3,
  MessageCircle,
  Briefcase,
  Star,
  Instagram,
  Linkedin,
  Twitter,
  ArrowRight,
  Menu,
  Check
} from "lucide-react";

export function Premium() {
  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-300 font-sans selection:bg-[#22C55E]/30 overflow-hidden">
      {/* 1. Fixed Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0F172A]/80 backdrop-blur-md border-b border-[#1F2937]">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white font-bold text-xl tracking-tight">
            <div className="bg-[#22C55E]/10 p-1.5 rounded-lg border border-[#22C55E]/20">
              <Scissors className="w-5 h-5 text-[#22C55E]" />
            </div>
            ManiControl
          </div>
          
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#recursos" className="hover:text-white transition-colors">Recursos</a>
            <a href="#beneficios" className="hover:text-white transition-colors">Benefícios</a>
            <a href="#planos" className="hover:text-white transition-colors">Planos</a>
          </nav>
          
          <div className="hidden md:flex items-center gap-4">
            <button className="text-sm font-medium hover:text-white transition-colors">Entrar</button>
            <button className="bg-[#22C55E] hover:bg-[#16a34a] text-white text-sm font-medium px-4 py-2 rounded-lg transition-all shadow-[0_0_15px_rgba(34,197,94,0.3)]">
              Começar Grátis
            </button>
          </div>
          
          <button className="md:hidden text-slate-300 hover:text-white">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="pt-32 pb-20 px-6 relative">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#22C55E]/10 blur-[120px] rounded-full pointer-events-none" />
        
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="z-10"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#22C55E]/10 border border-[#22C55E]/20 text-[#22C55E] text-xs font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22C55E]"></span>
              </span>
              N.1 em gestão de salões
            </div>
            
            <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-[1.1] tracking-tight mb-6">
              O sistema completo para gestão de salões <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#22C55E] to-emerald-300">modernos.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-400 mb-8 max-w-lg leading-relaxed">
              Agendamentos, clientes, financeiro e automações em um único lugar. Feito para crescer o seu negócio.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <button className="w-full sm:w-auto bg-[#22C55E] hover:bg-[#16a34a] text-white font-medium px-6 py-3 rounded-lg transition-all shadow-[0_0_20px_rgba(34,197,94,0.4)] flex items-center justify-center gap-2">
                Teste Grátis <ArrowRight className="w-4 h-4" />
              </button>
              <button className="w-full sm:w-auto bg-[#111827] hover:bg-[#1F2937] border border-[#1F2937] text-white font-medium px-6 py-3 rounded-lg transition-all flex items-center justify-center">
                Ver Demonstração
              </button>
            </div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative z-10"
          >
            {/* Fake Dashboard Mockup */}
            <div className="relative rounded-2xl bg-[#0F172A] border border-[#1F2937] shadow-2xl shadow-black/50 overflow-hidden ring-1 ring-white/10">
              <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
              
              {/* Mockup Header */}
              <div className="h-10 bg-[#111827] border-b border-[#1F2937] flex items-center px-4 gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-green-500/80" />
                </div>
                <div className="mx-auto w-48 h-5 bg-[#0F172A] rounded-md border border-[#1F2937]" />
              </div>
              
              {/* Mockup Body */}
              <div className="flex h-[400px]">
                {/* Sidebar */}
                <div className="w-16 border-r border-[#1F2937] flex flex-col items-center py-4 gap-4 bg-[#111827]/50">
                  <div className="w-8 h-8 rounded-lg bg-[#22C55E]/20 text-[#22C55E] flex items-center justify-center"><Scissors className="w-4 h-4" /></div>
                  <div className="w-8 h-8 rounded-lg bg-white/5" />
                  <div className="w-8 h-8 rounded-lg bg-white/5" />
                  <div className="w-8 h-8 rounded-lg bg-white/5" />
                </div>
                
                {/* Content */}
                <div className="flex-1 p-6 flex flex-col gap-6">
                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-[#1F2937] bg-[#111827]">
                      <div className="text-xs text-slate-400 mb-1">Receita Hoje</div>
                      <div className="text-xl font-bold text-white">R$ 1.240,00</div>
                      <div className="text-xs text-[#22C55E] mt-1 flex items-center gap-1">↑ 12% vs ontem</div>
                    </div>
                    <div className="p-4 rounded-xl border border-[#1F2937] bg-[#111827]">
                      <div className="text-xs text-slate-400 mb-1">Agendamentos</div>
                      <div className="text-xl font-bold text-white">24</div>
                      <div className="text-xs text-[#22C55E] mt-1 flex items-center gap-1">↑ 4 novos</div>
                    </div>
                  </div>
                  
                  {/* Chart fake */}
                  <div className="flex-1 border border-[#1F2937] rounded-xl bg-[#111827] p-4 flex flex-col">
                    <div className="text-sm font-medium text-white mb-4">Fluxo Semanal</div>
                    <div className="flex-1 flex items-end gap-3 px-2">
                      {[40, 60, 45, 80, 50, 90, 70].map((h, i) => (
                        <div key={i} className="flex-1 rounded-t-sm bg-[#22C55E]" style={{ height: `${h}%`, opacity: i === 5 ? 1 : 0.6 }} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Floating Elements */}
            <motion.div 
              animate={{ y: [-10, 10, -10] }} 
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -right-6 top-20 bg-[#111827] border border-[#1F2937] px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 backdrop-blur-md"
            >
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                <CalendarDays className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-white">Novo agendamento</div>
                <div className="text-xs text-slate-400">Ana Silva • 14:30</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 3. Social proof bar */}
      <section className="border-y border-[#1F2937] bg-[#111827]/30 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap justify-center md:justify-between items-center gap-8 md:gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-white mb-1">+500</div>
            <div className="text-sm text-slate-400">Salões ativos</div>
          </div>
          <div className="hidden md:block w-px h-8 bg-[#1F2937]" />
          <div>
            <div className="text-2xl font-bold text-white mb-1">98%</div>
            <div className="text-sm text-slate-400">Satisfação</div>
          </div>
          <div className="hidden md:block w-px h-8 bg-[#1F2937]" />
          <div>
            <div className="text-2xl font-bold text-white mb-1">R$ 2M+</div>
            <div className="text-sm text-slate-400">Processados / mês</div>
          </div>
          <div className="hidden md:block w-px h-8 bg-[#1F2937]" />
          <div>
            <div className="text-2xl font-bold text-white mb-1">24h</div>
            <div className="text-sm text-slate-400">Suporte humanizado</div>
          </div>
        </div>
      </section>

      {/* 4. Benefits/Features grid */}
      <section id="recursos" className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Tudo que você precisa em um lugar</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">Substitua planilhas, cadernos e múltiplos sistemas por uma única plataforma inteligente.</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: CalendarDays, title: "Agendamento Inteligente", desc: "Calendário visual com bloqueios automáticos e envio de lembretes." },
              { icon: Wallet, title: "Gestão Financeira", desc: "Fluxo de caixa, comissões calculadas automaticamente e fechamento de dia." },
              { icon: Users, title: "Controle de Clientes", desc: "Histórico completo de serviços, preferências e fichas de anamnese." },
              { icon: BarChart3, title: "Relatórios Avançados", desc: "Dashboards visuais com as métricas que importam para o seu crescimento." },
              { icon: MessageCircle, title: "WhatsApp Integrado", desc: "Confirmações de agendamento automáticas direto no WhatsApp do cliente." },
              { icon: Briefcase, title: "Gestão de Equipe", desc: "Controle de acessos, metas individuais e painel exclusivo para profissionais." }
            ].map((feature, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group p-6 rounded-2xl bg-[#111827] border border-[#1F2937] hover:border-[#22C55E]/50 transition-colors relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-[#22C55E]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                <div className="w-12 h-12 rounded-xl bg-[#22C55E]/10 flex items-center justify-center text-[#22C55E] mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-slate-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. How it works */}
      <section className="py-24 px-6 bg-[#111827]/50 border-y border-[#1F2937]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Simples de começar</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">Em menos de 5 minutos seu salão já estará operando com mais eficiência.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Desktop Connector Line */}
            <div className="hidden md:block absolute top-8 left-1/6 right-1/6 h-0.5 bg-gradient-to-r from-transparent via-[#1F2937] to-transparent z-0" />
            
            {[
              { num: "01", title: "Cadastre seu salão", desc: "Crie sua conta e configure seus serviços, preços e profissionais." },
              { num: "02", title: "Organize agendamentos", desc: "Importe seus clientes ou comece a agendar com nossa interface simplificada." },
              { num: "03", title: "Cresça seu negócio", desc: "Acompanhe relatórios, fidelize clientes e foque no que importa." }
            ].map((step, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.2 }}
                className="relative z-10 flex flex-col items-center text-center"
              >
                <div className="w-16 h-16 rounded-full bg-[#0F172A] border-2 border-[#22C55E] flex items-center justify-center text-2xl font-bold text-white mb-6 shadow-[0_0_15px_rgba(34,197,94,0.3)]">
                  {step.num}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                <p className="text-slate-400">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Dashboard Preview section */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[#22C55E]/5 blur-[150px] rounded-full pointer-events-none w-full h-[500px] top-1/2 -translate-y-1/2" />
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Uma visão clara do seu negócio</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">Tome decisões baseadas em dados reais, não em intuição.</p>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative rounded-2xl bg-[#0F172A] border border-[#1F2937] shadow-2xl shadow-black/80 overflow-hidden"
          >
            {/* Header */}
            <div className="h-12 bg-[#111827] border-b border-[#1F2937] flex items-center justify-between px-4">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-[#1F2937]" />
                <div className="w-3 h-3 rounded-full bg-[#1F2937]" />
                <div className="w-3 h-3 rounded-full bg-[#1F2937]" />
              </div>
              <div className="flex gap-2">
                <div className="w-24 h-6 rounded bg-[#1F2937]" />
                <div className="w-8 h-6 rounded bg-[#22C55E]/20" />
              </div>
            </div>
            
            <div className="p-6 md:p-8 flex flex-col gap-8 bg-gradient-to-b from-[#111827]/50 to-transparent">
              <div className="flex justify-between items-end">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-1">Visão Geral</h3>
                  <p className="text-sm text-slate-400">Acompanhamento de performance de Outubro.</p>
                </div>
                <div className="hidden sm:flex gap-2">
                  <div className="px-3 py-1.5 rounded-md border border-[#1F2937] text-sm text-white">Semana</div>
                  <div className="px-3 py-1.5 rounded-md bg-[#22C55E]/10 border border-[#22C55E]/30 text-sm text-[#22C55E] font-medium">Mês</div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Faturamento", val: "R$ 42.500", inc: "+15%" },
                  { label: "Agendamentos", val: "342", inc: "+8%" },
                  { label: "Ticket Médio", val: "R$ 124", inc: "+2%" },
                  { label: "Novos Clientes", val: "48", inc: "+24%" }
                ].map((stat, i) => (
                  <div key={i} className="p-5 rounded-xl border border-[#1F2937] bg-[#111827]/80">
                    <div className="text-sm text-slate-400 mb-2">{stat.label}</div>
                    <div className="text-2xl font-bold text-white mb-2">{stat.val}</div>
                    <div className="text-xs text-[#22C55E] flex items-center gap-1"><ArrowRight className="w-3 h-3 -rotate-45" /> {stat.inc}</div>
                  </div>
                ))}
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="md:col-span-2 p-5 rounded-xl border border-[#1F2937] bg-[#111827]/80 flex flex-col h-64">
                  <div className="text-sm font-medium text-white mb-6">Receita vs Despesas</div>
                  <div className="flex-1 flex items-end gap-2 px-2">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div key={i} className="flex-1 flex flex-col justify-end gap-1 group relative">
                        <div className="w-full bg-[#1F2937] rounded-sm transition-all group-hover:bg-slate-600" style={{ height: `${Math.random() * 30 + 10}%` }} />
                        <div className="w-full bg-[#22C55E] rounded-sm transition-all group-hover:bg-[#16a34a]" style={{ height: `${Math.random() * 50 + 20}%` }} />
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="p-5 rounded-xl border border-[#1F2937] bg-[#111827]/80">
                  <div className="text-sm font-medium text-white mb-4">Próximos Agendamentos</div>
                  <div className="flex flex-col gap-3">
                    {[
                      { n: "Julia M.", s: "Corte + Hidratação", t: "09:00" },
                      { n: "Carla P.", s: "Coloração", t: "10:30" },
                      { n: "Amanda R.", s: "Manicure", t: "11:00" },
                      { n: "Fernanda", s: "Escova", t: "13:00" }
                    ].map((app, i) => (
                      <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-[#0F172A] border border-[#1F2937]">
                        <div>
                          <div className="text-sm font-medium text-white">{app.n}</div>
                          <div className="text-xs text-slate-400">{app.s}</div>
                        </div>
                        <div className="text-xs font-bold bg-[#1F2937] px-2 py-1 rounded text-white">{app.t}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 7. Pricing section */}
      <section id="planos" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Planos simples e transparentes</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">Escolha o plano ideal para o tamanho do seu salão.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Starter */}
            <div className="p-8 rounded-2xl bg-[#111827] border border-[#1F2937] flex flex-col">
              <div className="text-xl font-bold text-white mb-2">Starter</div>
              <p className="text-slate-400 text-sm mb-6">Para profissionais autônomos iniciando.</p>
              <div className="text-4xl font-bold text-white mb-6">Grátis</div>
              <ul className="flex flex-col gap-4 mb-8 flex-1">
                {["Até 50 agendamentos/mês", "1 profissional", "Gestão básica de clientes", "Suporte por email"].map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-300 text-sm">
                    <Check className="w-4 h-4 text-[#22C55E]" /> {f}
                  </li>
                ))}
              </ul>
              <button className="w-full py-3 rounded-lg border border-[#1F2937] hover:bg-[#1F2937] text-white font-medium transition-colors">
                Começar Grátis
              </button>
            </div>

            {/* Pro */}
            <div className="p-8 rounded-2xl bg-[#111827] border-2 border-[#22C55E] relative flex flex-col shadow-[0_0_30px_rgba(34,197,94,0.1)] transform md:-translate-y-4">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#22C55E] text-white text-xs font-bold px-3 py-1 rounded-full">
                Mais popular
              </div>
              <div className="text-xl font-bold text-white mb-2">Pro</div>
              <p className="text-slate-400 text-sm mb-6">Para salões em crescimento.</p>
              <div className="flex items-baseline gap-1 mb-6">
                <div className="text-4xl font-bold text-white">R$ 49</div>
                <div className="text-slate-400">/mês</div>
              </div>
              <ul className="flex flex-col gap-4 mb-8 flex-1">
                {["Agendamentos ilimitados", "Até 5 profissionais", "Gestão financeira completa", "Lembretes via WhatsApp", "Suporte prioritário"].map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-300 text-sm">
                    <Check className="w-4 h-4 text-[#22C55E]" /> {f}
                  </li>
                ))}
              </ul>
              <button className="w-full py-3 rounded-lg bg-[#22C55E] hover:bg-[#16a34a] text-white font-medium transition-colors shadow-lg shadow-[#22C55E]/20">
                Assinar Pro
              </button>
            </div>

            {/* Premium */}
            <div className="p-8 rounded-2xl bg-[#111827] border border-[#1F2937] flex flex-col">
              <div className="text-xl font-bold text-white mb-2">Premium</div>
              <p className="text-slate-400 text-sm mb-6">Para redes e grandes salões.</p>
              <div className="flex items-baseline gap-1 mb-6">
                <div className="text-4xl font-bold text-white">R$ 99</div>
                <div className="text-slate-400">/mês</div>
              </div>
              <ul className="flex flex-col gap-4 mb-8 flex-1">
                {["Tudo do plano Pro", "Profissionais ilimitados", "Múltiplas unidades", "Relatórios avançados", "API e integrações"].map((f, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-300 text-sm">
                    <Check className="w-4 h-4 text-[#22C55E]" /> {f}
                  </li>
                ))}
              </ul>
              <button className="w-full py-3 rounded-lg border border-[#1F2937] hover:bg-[#1F2937] text-white font-medium transition-colors">
                Assinar Premium
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Testimonials */}
      <section className="py-24 px-6 bg-[#111827]/50 border-y border-[#1F2937]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Amado por quem usa</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">Veja o que dizem os donos de salão que já revolucionaram sua gestão.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { q: "ManiControl transformou meu salão. Antes eu perdia horas fechando o caixa no papel, agora tudo é automático e sem erros. Excelente!", n: "Mariana Costa", r: "Studio Mariana" },
              { q: "A integração com WhatsApp reduziu nossas faltas em quase 80%. O sistema se paga sozinho no primeiro mês. Melhor investimento que fizemos.", n: "Carlos Santos", r: "Barbearia CS" },
              { q: "A interface é tão simples que até nossa equipe mais antiga aprendeu a usar no primeiro dia. Os relatórios me ajudam a ver onde estamos crescendo.", n: "Juliana Silva", r: "Espaço Beauty" }
            ].map((test, i) => (
              <div key={i} className="p-6 rounded-2xl bg-[#111827] border border-[#1F2937] flex flex-col">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-yellow-500 text-yellow-500" />)}
                </div>
                <p className="text-slate-300 italic mb-6 flex-1">"{test.q}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1F2937] flex items-center justify-center text-white font-bold">
                    {test.n.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{test.n}</div>
                    <div className="text-xs text-slate-400">{test.r}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Final CTA */}
      <section className="py-32 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[#22C55E]/5" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#22C55E]/20 via-transparent to-transparent opacity-50" />
        
        {/* Subtle dot particles background */}
        <div className="absolute inset-0" style={{ backgroundImage: "radial-gradient(#1F2937 1px, transparent 1px)", backgroundSize: "32px 32px", opacity: 0.5 }} />

        <div className="max-w-3xl mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
            Transforme seu salão em um negócio profissional.
          </h2>
          <p className="text-xl text-slate-300 mb-10">
            Junte-se a mais de 500 salões que já profissionalizaram sua gestão com o ManiControl.
          </p>
          <button className="bg-[#22C55E] hover:bg-[#16a34a] text-white font-bold text-lg px-8 py-4 rounded-xl transition-all shadow-[0_0_30px_rgba(34,197,94,0.4)] hover:shadow-[0_0_40px_rgba(34,197,94,0.6)] hover:-translate-y-1">
            Começar Gratuitamente
          </button>
        </div>
      </section>

      {/* 10. Footer */}
      <footer className="py-12 px-6 border-t border-[#1F2937] bg-[#0F172A]">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 text-white font-bold text-xl tracking-tight mb-4">
              <div className="bg-[#22C55E]/10 p-1.5 rounded-lg border border-[#22C55E]/20">
                <Scissors className="w-5 h-5 text-[#22C55E]" />
              </div>
              ManiControl
            </div>
            <p className="text-sm text-slate-400 mb-6">
              A plataforma definitiva para gestão de salões de beleza, clínicas de estética e barbearias.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Linkedin className="w-5 h-5" /></a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors"><Twitter className="w-5 h-5" /></a>
            </div>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-4">Produto</h4>
            <ul className="flex flex-col gap-2 text-sm text-slate-400">
              <li><a href="#" className="hover:text-[#22C55E] transition-colors">Recursos</a></li>
              <li><a href="#" className="hover:text-[#22C55E] transition-colors">Planos e Preços</a></li>
              <li><a href="#" className="hover:text-[#22C55E] transition-colors">Integrações</a></li>
              <li><a href="#" className="hover:text-[#22C55E] transition-colors">Atualizações</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-4">Empresa</h4>
            <ul className="flex flex-col gap-2 text-sm text-slate-400">
              <li><a href="#" className="hover:text-[#22C55E] transition-colors">Sobre nós</a></li>
              <li><a href="#" className="hover:text-[#22C55E] transition-colors">Carreiras</a></li>
              <li><a href="#" className="hover:text-[#22C55E] transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-[#22C55E] transition-colors">Contato</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-bold mb-4">Suporte</h4>
            <ul className="flex flex-col gap-2 text-sm text-slate-400">
              <li><a href="#" className="hover:text-[#22C55E] transition-colors">Central de Ajuda</a></li>
              <li><a href="#" className="hover:text-[#22C55E] transition-colors">Tutoriais em Vídeo</a></li>
              <li><a href="#" className="hover:text-[#22C55E] transition-colors">Status do Sistema</a></li>
            </ul>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto pt-8 border-t border-[#1F2937] flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2024 ManiControl. Todos os direitos reservados.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Termos de Uso</a>
            <a href="#" className="hover:text-white transition-colors">Privacidade</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
