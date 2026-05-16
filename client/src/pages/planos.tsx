import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Check, Crown, Sparkles, Star, Loader2, QrCode } from "lucide-react";
import { useState } from "react";
import { useSearch } from "wouter";
import { motion } from "framer-motion";

interface AbacatepaySubscription {
  status: string | null;
  tier: string | null;
  interval: string | null;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(amount / 100);
}

const PLANS = [
  {
    tier: "free",
    name: "Gratuito",
    description: "Plano básico para começar. Ideal para profissionais autônomos.",
    icon: Sparkles,
    monthly: 0,
    yearly: 0,
    features: [
      "Até 30 clientes",
      "Até 50 agendamentos/mês",
      "1 profissional",
      "Link de agendamento online",
    ],
  },
  {
    tier: "pro",
    name: "Profissional",
    description: "Para salões em crescimento. Recursos completos de gestão.",
    icon: Star,
    popular: true,
    monthly: 4990,
    yearly: 29790,
    abacatePayMonthlyId: "prod_murUkxENZYhehbHXs2ZJR5GU",
    abacatePayYearlyId: "prod_eRHHmJqnsNTmPwLmejdYqTGr",
    features: [
      "Até 30 clientes",
      "Até 30 agendamentos/mês",
      "Até 30 profissionais",
      "Relatórios financeiros",
      "Controle de despesas",
      "Integração WhatsApp",
      "Link de agendamento online",
    ],
  },
  {
    tier: "premium",
    name: "Premium",
    description: "Para studios e redes. Todos os recursos sem limites.",
    icon: Crown,
    monthly: 9990,
    yearly: 79090,
    abacatePayMonthlyId: "prod_yCsGafCeAhtdBDkDmeyy4XRJ",
    abacatePayYearlyId: "prod_udBLqP3q5LkYFCRLBBme3mSK",
    features: [
      "Tudo do Profissional",
      "Profissionais ilimitados",
      "Relatórios avançados",
      "Exportação de dados",
      "Suporte prioritário",
      "Multi-unidades (em breve)",
    ],
  },
];

export default function Planos() {
  const { toast } = useToast();
  const search = useSearch();
  const params = new URLSearchParams(search);

  const [billingInterval, setBillingInterval] = useState<"month" | "year">("month");
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  const { data: apSubData, isLoading: apSubLoading } = useQuery<AbacatepaySubscription>({
    queryKey: ["/api/abacatepay/subscription"],
  });

  const abacateCheckoutMutation = useMutation({
    mutationFn: async ({ tier, interval }: { tier: string; interval: string }) => {
      const res = await apiRequest("POST", "/api/abacatepay/checkout", { tier, interval });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Erro no checkout");
      return data;
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      } else {
        setLoadingTier(null);
        toast({ title: "Erro", description: "Link de checkout não encontrado.", variant: "destructive" });
      }
    },
    onError: (err: any) => {
      setLoadingTier(null);
      toast({ title: "Erro no checkout", description: err.message || "Falha ao iniciar o checkout.", variant: "destructive" });
    },
  });

  if (params.get("ap_success") === "1") {
    const tier = params.get("tier");
    const interval = params.get("interval");
    toast({
      title: "Pagamento confirmado!",
      description: `Plano ${tier === "pro" ? "Profissional" : "Premium"} ${interval === "yearly" ? "anual" : "mensal"} ativado.`,
    });
    queryClient.invalidateQueries({ queryKey: ["/api/abacatepay/subscription"] });
    window.history.replaceState({}, "", "/planos");
  }

  const isApSubscribed = apSubData?.status === "active";

  if (apSubLoading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-5xl mx-auto">
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-serif font-bold" data-testid="text-planos-title">
          Planos e Assinaturas
        </h1>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Escolha o plano ideal para o seu negócio. Pague via PIX ou cartão brasileiro.
        </p>
      </div>

      {/* Billing toggle */}
      <div className="flex items-center justify-center gap-2">
        <Button variant={billingInterval === "month" ? "default" : "outline"} size="sm"
          onClick={() => setBillingInterval("month")} data-testid="button-billing-monthly">
          Mensal
        </Button>
        <Button variant={billingInterval === "year" ? "default" : "outline"} size="sm"
          onClick={() => setBillingInterval("year")} data-testid="button-billing-yearly">
          Anual
          <Badge variant="secondary" className="ml-1">Economize</Badge>
        </Button>
      </div>

      {/* Active subscription banner */}
      {isApSubscribed && (
        <Card className="p-4 text-center border-primary/30 bg-primary/5">
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <p className="text-sm font-medium">
              Plano {apSubData?.tier === "pro" ? "Profissional" : "Premium"} ativo
              {apSubData?.interval === "yearly" ? " — Anual" : " — Mensal"}
            </p>
          </div>
        </Card>
      )}

      {/* Plan cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANS.map((plan, idx) => {
          const Icon = plan.icon;
          const isFree = plan.tier === "free";
          const displayAmount = billingInterval === "year" && plan.yearly
            ? Math.round(plan.yearly / 12)
            : plan.monthly;
          const isThisLoading = loadingTier === plan.tier && abacateCheckoutMutation.isPending;

          return (
            <motion.div key={plan.tier} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}>
              <Card className={`p-6 flex flex-col h-full relative ${plan.popular ? "border-primary border-2" : ""}`}
                data-testid={`card-plan-${plan.tier}`}>
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap">Mais Popular</Badge>
                )}

                <div className="space-y-4 flex-1">
                  <div className="flex items-center gap-2">
                    <div className={`w-10 h-10 rounded-md flex items-center justify-center ${plan.popular ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-lg" data-testid={`text-plan-name-${plan.tier}`}>{plan.name}</h3>
                  </div>

                  <p className="text-sm text-muted-foreground">{plan.description}</p>

                  <div className="pt-2 min-h-[3.5rem]">
                    {isFree ? (
                      <span className="text-3xl font-bold">Grátis</span>
                    ) : (
                      <>
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-bold">{formatCurrency(displayAmount)}</span>
                          <span className="text-sm text-muted-foreground">/mês</span>
                        </div>
                        {billingInterval === "year" && plan.yearly > 0 && (
                          <p className="text-xs text-primary mt-1 font-medium">
                            {formatCurrency(plan.yearly)}/ano — cobrado anualmente
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  <ul className="space-y-2 pt-2">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6">
                  {isFree ? (
                    <Button variant="outline" className="w-full" disabled data-testid={`button-plan-${plan.tier}`}>
                      Plano Atual
                    </Button>
                  ) : isApSubscribed ? (
                    <Button variant="outline" className="w-full" disabled data-testid={`button-plan-${plan.tier}`}>
                      {apSubData?.tier === plan.tier ? "Plano Ativo" : "Assinar"}
                    </Button>
                  ) : (
                    <Button variant={plan.popular ? "default" : "outline"} className="w-full"
                      onClick={() => {
                        setLoadingTier(plan.tier);
                        abacateCheckoutMutation.mutate({
                          tier: plan.tier,
                          interval: billingInterval === "year" ? "yearly" : "monthly",
                        });
                      }}
                      disabled={abacateCheckoutMutation.isPending} data-testid={`button-plan-${plan.tier}`}>
                      {isThisLoading
                        ? <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        : <QrCode className="w-4 h-4 mr-2" />}
                      Pagar com PIX / Cartão
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground pt-2">
        <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-primary" />Dados seguros e criptografados</span>
        <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-primary" />Cancele quando quiser</span>
        <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-primary" />Suporte em português</span>
        <span className="flex items-center gap-1.5"><QrCode className="w-3.5 h-3.5 text-primary" />PIX ou cartão brasileiro</span>
      </div>
    </div>
  );
}
