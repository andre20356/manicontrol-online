import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Check, Crown, Sparkles, Star, ExternalLink, Loader2 } from "lucide-react";
import { useState } from "react";
import { useSearch } from "wouter";

interface Price {
  id: string;
  unitAmount: number;
  currency: string;
  recurring: { interval: string } | null;
}

interface Product {
  id: string;
  name: string;
  description: string;
  metadata: Record<string, string> | null;
  prices: Price[];
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(amount / 100);
}

const tierIcons: Record<string, typeof Sparkles> = {
  free: Sparkles,
  pro: Star,
  premium: Crown,
};

export default function Planos() {
  const { user } = useAuth();
  const { toast } = useToast();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const [billingInterval, setBillingInterval] = useState<"month" | "year">("month");

  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/stripe/products"],
  });

  const { data: subscriptionData, isLoading: subLoading } = useQuery<{ subscription: any }>({
    queryKey: ["/api/stripe/subscription"],
  });

  const checkoutMutation = useMutation({
    mutationFn: async (priceId: string) => {
      const res = await apiRequest("POST", "/api/stripe/checkout", { priceId });
      return await res.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao iniciar o checkout. Tente novamente.", variant: "destructive" });
    },
  });

  const portalMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/stripe/portal", {});
      return await res.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao abrir o portal. Tente novamente.", variant: "destructive" });
    },
  });

  if (params.get("success") === "true") {
    toast({ title: "Assinatura ativada!", description: "Seu plano foi ativado com sucesso. Aproveite 30 dias gratis!" });
    queryClient.invalidateQueries({ queryKey: ["/api/stripe/subscription"] });
    window.history.replaceState({}, "", "/planos");
  }
  if (params.get("canceled") === "true") {
    toast({ title: "Checkout cancelado", description: "Voce pode escolher um plano a qualquer momento." });
    window.history.replaceState({}, "", "/planos");
  }

  const subscription = subscriptionData?.subscription;
  const isSubscribed = subscription && subscription.status !== "canceled";

  const sortedProducts = products
    ? [...products].sort((a, b) => {
        const orderA = parseInt(a.metadata?.order || "99");
        const orderB = parseInt(b.metadata?.order || "99");
        return orderA - orderB;
      })
    : [];

  if (productsLoading || subLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="text-center space-y-2">
          <Skeleton className="h-8 w-64 mx-auto" />
          <Skeleton className="h-4 w-96 mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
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
          Escolha o plano ideal para o seu negocio. Todos os planos pagos incluem 30 dias gratis.
        </p>
      </div>

      {sortedProducts.length > 0 && sortedProducts.some(p => p.prices.length > 1) && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant={billingInterval === "month" ? "default" : "outline"}
            size="sm"
            onClick={() => setBillingInterval("month")}
            data-testid="button-billing-monthly"
          >
            Mensal
          </Button>
          <Button
            variant={billingInterval === "year" ? "default" : "outline"}
            size="sm"
            onClick={() => setBillingInterval("year")}
            data-testid="button-billing-yearly"
          >
            Anual
            <Badge variant="secondary" className="ml-1">-20%</Badge>
          </Button>
        </div>
      )}

      {isSubscribed && (
        <Card className="p-4 text-center space-y-3">
          <p className="text-sm text-muted-foreground">
            Voce possui uma assinatura ativa.
            {subscription.status === "trialing" && " (Periodo de teste)"}
          </p>
          <Button
            variant="outline"
            onClick={() => portalMutation.mutate()}
            disabled={portalMutation.isPending}
            data-testid="button-manage-subscription"
          >
            {portalMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ExternalLink className="w-4 h-4" />
            )}
            <span className="ml-2">Gerenciar Assinatura</span>
          </Button>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {sortedProducts.map((product) => {
          const tier = product.metadata?.tier || "free";
          const isPopular = product.metadata?.popular === "true";
          const features: string[] = product.metadata?.features
            ? JSON.parse(product.metadata.features)
            : [];
          const Icon = tierIcons[tier] || Sparkles;

          const monthlyPrice = product.prices.find(
            (p) => p.recurring?.interval === "month"
          );
          const yearlyPrice = product.prices.find(
            (p) => p.recurring?.interval === "year"
          );

          const selectedPrice = billingInterval === "year" && yearlyPrice ? yearlyPrice : monthlyPrice;
          const isFree = tier === "free";
          const displayAmount = selectedPrice
            ? billingInterval === "year" && yearlyPrice
              ? yearlyPrice.unitAmount / 12
              : selectedPrice.unitAmount
            : 0;

          return (
            <Card
              key={product.id}
              className={`p-6 flex flex-col relative ${isPopular ? "border-primary border-2" : ""}`}
              data-testid={`card-plan-${tier}`}
            >
              {isPopular && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                  Mais Popular
                </Badge>
              )}

              <div className="space-y-4 flex-1">
                <div className="flex items-center gap-2">
                  <div className={`w-10 h-10 rounded-md flex items-center justify-center ${
                    isPopular ? "bg-primary text-primary-foreground" : "bg-muted"
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg" data-testid={`text-plan-name-${tier}`}>
                      {product.name}
                    </h3>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground">{product.description}</p>

                <div className="pt-2">
                  {isFree ? (
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold">Gratis</span>
                    </div>
                  ) : (
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold">
                        {formatCurrency(displayAmount)}
                      </span>
                      <span className="text-sm text-muted-foreground">/mes</span>
                    </div>
                  )}
                  {!isFree && billingInterval === "year" && yearlyPrice && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Cobrado {formatCurrency(yearlyPrice.unitAmount)}/ano
                    </p>
                  )}
                  {!isFree && (
                    <p className="text-xs text-primary mt-1 font-medium">
                      30 dias gratis
                    </p>
                  )}
                </div>

                <ul className="space-y-2 pt-2">
                  {features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6">
                {isFree ? (
                  <Button variant="outline" className="w-full" disabled data-testid={`button-plan-${tier}`}>
                    Plano Atual
                  </Button>
                ) : isSubscribed ? (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => portalMutation.mutate()}
                    disabled={portalMutation.isPending}
                    data-testid={`button-plan-${tier}`}
                  >
                    Gerenciar
                  </Button>
                ) : (
                  <Button
                    variant={isPopular ? "default" : "outline"}
                    className="w-full"
                    onClick={() => {
                      if (selectedPrice) {
                        checkoutMutation.mutate(selectedPrice.id);
                      }
                    }}
                    disabled={checkoutMutation.isPending || !selectedPrice}
                    data-testid={`button-plan-${tier}`}
                  >
                    {checkoutMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Comecar teste gratis"
                    )}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {sortedProducts.length === 0 && !productsLoading && (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">
            Os planos estarao disponiveis em breve.
          </p>
        </Card>
      )}
    </div>
  );
}
