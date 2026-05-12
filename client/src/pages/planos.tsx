import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Check, Crown, Sparkles, Star, ExternalLink, Loader2, CreditCard, QrCode, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useSearch } from "wouter";
import { motion, AnimatePresence } from "framer-motion";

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

interface AbacatepaySubscription {
  status: string | null;
  tier: string | null;
  interval: string | null;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(amount / 100);
}

const tierIcons: Record<string, typeof Sparkles> = {
  free: Sparkles,
  pro: Star,
  premium: Crown,
};

const ABACATEPAY_PRICES: Record<string, Record<string, number>> = {
  pro: { month: 4990, year: 29790 },
  premium: { month: 9990, year: 79090 },
};

type PaymentMethod = "abacatepay" | "stripe";

interface CheckoutTarget {
  tier: string;
  interval: "monthly" | "yearly";
  productName: string;
  price: number;
}

function formatCPF(value: string) {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
    .slice(0, 14);
}

function formatPhone(value: string) {
  return value
    .replace(/\D/g, "")
    .replace(/(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2")
    .slice(0, 15);
}

export default function Planos() {
  const { user } = useAuth();
  const { toast } = useToast();
  const search = useSearch();
  const params = new URLSearchParams(search);

  const [billingInterval, setBillingInterval] = useState<"month" | "year">("month");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("abacatepay");
  const [checkoutTarget, setCheckoutTarget] = useState<CheckoutTarget | null>(null);
  const [phone, setPhone] = useState("");
  const [cpf, setCpf] = useState("");

  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/stripe/products"],
  });

  const { data: subscriptionData, isLoading: subLoading } = useQuery<{ subscription: any }>({
    queryKey: ["/api/stripe/subscription"],
  });

  const { data: apSubData, isLoading: apSubLoading } = useQuery<AbacatepaySubscription>({
    queryKey: ["/api/abacatepay/subscription"],
  });

  const stripeCheckoutMutation = useMutation({
    mutationFn: async (priceId: string) => {
      const res = await apiRequest("POST", "/api/stripe/checkout", { priceId });
      return await res.json();
    },
    onSuccess: (data) => {
      if (data.url) window.location.href = data.url;
    },
    onError: () => {
      toast({ title: "Erro", description: "Falha ao iniciar o checkout Stripe.", variant: "destructive" });
    },
  });

  const abacateCheckoutMutation = useMutation({
    mutationFn: async ({ tier, interval, phone, taxId }: { tier: string; interval: string; phone: string; taxId: string }) => {
      const res = await apiRequest("POST", "/api/abacatepay/checkout", { tier, interval, phone, taxId });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Erro no checkout");
      return data;
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast({ title: "Erro", description: "Link de checkout não encontrado.", variant: "destructive" });
      }
    },
    onError: (err: any) => {
      toast({ title: "Erro no checkout", description: err.message || "Falha ao iniciar o checkout via AbacatePay. Verifique sua chave de API.", variant: "destructive" });
    },
  });

  const portalMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/stripe/portal", {});
      return await res.json();
    },
    onSuccess: (data) => { if (data.url) window.location.href = data.url; },
    onError: () => { toast({ title: "Erro", description: "Falha ao abrir o portal Stripe.", variant: "destructive" }); },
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
  if (params.get("success") === "true") {
    toast({ title: "Assinatura ativada!", description: "30 dias grátis iniciados." });
    queryClient.invalidateQueries({ queryKey: ["/api/stripe/subscription"] });
    window.history.replaceState({}, "", "/planos");
  }
  if (params.get("canceled") === "true") {
    toast({ title: "Checkout cancelado", description: "Você pode assinar quando quiser." });
    window.history.replaceState({}, "", "/planos");
  }

  const stripeSubscription = subscriptionData?.subscription;
  const isStripeSubscribed = stripeSubscription && stripeSubscription.status !== "canceled";
  const isApSubscribed = apSubData?.status === "active";
  const isSubscribed = isStripeSubscribed || isApSubscribed;

  const sortedProducts = products
    ? [...products].sort((a, b) => parseInt(a.metadata?.order || "99") - parseInt(b.metadata?.order || "99"))
    : [];

  if (productsLoading || subLoading || apSubLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="text-center space-y-2">
          <Skeleton className="h-8 w-64 mx-auto" />
          <Skeleton className="h-4 w-96 mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-96" />)}
        </div>
      </div>
    );
  }

  const handleAbacateClick = (tier: string, productName: string) => {
    const apPrices = ABACATEPAY_PRICES[tier];
    if (!apPrices) return;
    const price = billingInterval === "year" ? apPrices.year : apPrices.month;
    setCheckoutTarget({ tier, interval: billingInterval === "year" ? "yearly" : "monthly", productName, price });
    setPhone("");
    setCpf("");
  };

  const handleAbacateConfirm = () => {
    if (!checkoutTarget) return;
    const rawPhone = phone.replace(/\D/g, "");
    const rawCpf = cpf.replace(/\D/g, "");
    if (rawPhone.length < 10) {
      toast({ title: "Celular inválido", description: "Informe um celular com DDD.", variant: "destructive" });
      return;
    }
    if (rawCpf.length !== 11) {
      toast({ title: "CPF inválido", description: "Informe um CPF válido com 11 dígitos.", variant: "destructive" });
      return;
    }
    abacateCheckoutMutation.mutate({
      tier: checkoutTarget.tier,
      interval: checkoutTarget.interval,
      phone: rawPhone,
      taxId: cpf,
    });
  };

  const isAnyPending = stripeCheckoutMutation.isPending || abacateCheckoutMutation.isPending;

  return (
    <div className="p-6 space-y-8 max-w-5xl mx-auto">
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-serif font-bold" data-testid="text-planos-title">
          Planos e Assinaturas
        </h1>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Escolha o plano ideal para o seu negócio. Todos os planos pagos incluem 30 dias grátis.
        </p>
      </div>

      {/* Billing toggle */}
      {sortedProducts.some(p => p.prices.length > 1) && (
        <div className="flex items-center justify-center gap-2">
          <Button variant={billingInterval === "month" ? "default" : "outline"} size="sm"
            onClick={() => setBillingInterval("month")} data-testid="button-billing-monthly">
            Mensal
          </Button>
          <Button variant={billingInterval === "year" ? "default" : "outline"} size="sm"
            onClick={() => setBillingInterval("year")} data-testid="button-billing-yearly">
            Anual
            <Badge variant="secondary" className="ml-1">-20%</Badge>
          </Button>
        </div>
      )}

      {/* Payment method selector */}
      {!isSubscribed && (
        <div className="flex flex-col items-center gap-3">
          <p className="text-sm text-muted-foreground font-medium">Forma de pagamento</p>
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-muted border border-border/50">
            <button
              onClick={() => setPaymentMethod("abacatepay")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${paymentMethod === "abacatepay" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              data-testid="button-payment-abacatepay"
            >
              <QrCode className="w-4 h-4" />
              PIX / Cartão
              <Badge className="bg-primary/15 text-primary border-0 text-[10px] px-1.5 py-0 font-semibold">Recomendado</Badge>
            </button>
            <button
              onClick={() => setPaymentMethod("stripe")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${paymentMethod === "stripe" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
              data-testid="button-payment-stripe"
            >
              <CreditCard className="w-4 h-4" />
              Cartão Internacional
            </button>
          </div>

          <AnimatePresence mode="wait">
            {paymentMethod === "abacatepay" && (
              <motion.p key="ap" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="text-xs text-muted-foreground">
                Pague via PIX ou cartão brasileiro — processado pela AbacatePay
              </motion.p>
            )}
            {paymentMethod === "stripe" && (
              <motion.p key="st" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="text-xs text-muted-foreground">
                Cartão internacional — processado pela Stripe com 30 dias grátis
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Active subscription banner */}
      {isSubscribed && (
        <Card className="p-4 text-center space-y-3 border-primary/30 bg-primary/5">
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <p className="text-sm font-medium">
              {isApSubscribed
                ? `Plano ${apSubData?.tier === "pro" ? "Profissional" : "Premium"} ativo via AbacatePay`
                : `Assinatura ${stripeSubscription?.status === "trialing" ? "(Período de teste)" : "ativa"} via Stripe`}
            </p>
          </div>
          {isStripeSubscribed && (
            <Button variant="outline" size="sm" onClick={() => portalMutation.mutate()} disabled={portalMutation.isPending}
              data-testid="button-manage-subscription">
              {portalMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ExternalLink className="w-4 h-4" />}
              <span className="ml-2">Gerenciar Assinatura Stripe</span>
            </Button>
          )}
        </Card>
      )}

      {/* Plan cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {sortedProducts.map((product, idx) => {
          const tier = product.metadata?.tier || "free";
          const isPopular = product.metadata?.popular === "true";
          const features: string[] = product.metadata?.features ? JSON.parse(product.metadata.features) : [];
          const Icon = tierIcons[tier] || Sparkles;
          const isFree = tier === "free";

          const monthlyPrice = product.prices.find(p => p.recurring?.interval === "month");
          const yearlyPrice = product.prices.find(p => p.recurring?.interval === "year");
          const selectedStripePrice = billingInterval === "year" && yearlyPrice ? yearlyPrice : monthlyPrice;
          const stripeDisplayAmount = selectedStripePrice
            ? billingInterval === "year" && yearlyPrice ? yearlyPrice.unitAmount / 12 : selectedStripePrice.unitAmount
            : 0;

          const apMonthlyAmount = ABACATEPAY_PRICES[tier]?.month;
          const apYearlyAmount = ABACATEPAY_PRICES[tier]?.year;
          const apDisplayAmount = billingInterval === "year" && apYearlyAmount ? apYearlyAmount / 12 : apMonthlyAmount;
          const displayAmount = paymentMethod === "abacatepay" && !isFree ? apDisplayAmount : stripeDisplayAmount;

          return (
            <motion.div key={product.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}>
              <Card className={`p-6 flex flex-col h-full relative ${isPopular ? "border-primary border-2" : ""}`}
                data-testid={`card-plan-${tier}`}>
                {isPopular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap">Mais Popular</Badge>
                )}

                <div className="space-y-4 flex-1">
                  <div className="flex items-center gap-2">
                    <div className={`w-10 h-10 rounded-md flex items-center justify-center ${isPopular ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-lg" data-testid={`text-plan-name-${tier}`}>{product.name}</h3>
                  </div>

                  <p className="text-sm text-muted-foreground">{product.description}</p>

                  <div className="pt-2 min-h-[3.5rem]">
                    {isFree ? (
                      <span className="text-3xl font-bold">Grátis</span>
                    ) : (
                      <>
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-bold">{displayAmount ? formatCurrency(displayAmount) : "—"}</span>
                          <span className="text-sm text-muted-foreground">/mês</span>
                        </div>
                        {billingInterval === "year" && (
                          <p className="text-xs text-primary mt-1 font-medium">
                            {paymentMethod === "abacatepay"
                              ? `${formatCurrency(apYearlyAmount!)}/ano via AbacatePay`
                              : `${formatCurrency(yearlyPrice?.unitAmount || 0)}/ano via Stripe`}
                          </p>
                        )}
                        {paymentMethod === "stripe" && billingInterval === "month" && (
                          <p className="text-xs text-primary mt-1 font-medium">30 dias grátis</p>
                        )}
                      </>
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
                    <Button variant="outline" className="w-full"
                      onClick={() => isStripeSubscribed && portalMutation.mutate()}
                      disabled={portalMutation.isPending} data-testid={`button-plan-${tier}`}>
                      Gerenciar
                    </Button>
                  ) : paymentMethod === "abacatepay" ? (
                    <Button variant={isPopular ? "default" : "outline"} className="w-full"
                      onClick={() => handleAbacateClick(tier, product.name)}
                      disabled={isAnyPending} data-testid={`button-plan-${tier}`}>
                      <QrCode className="w-4 h-4 mr-2" />
                      Pagar com PIX / Cartão
                    </Button>
                  ) : (
                    <Button variant={isPopular ? "default" : "outline"} className="w-full"
                      onClick={() => { if (selectedStripePrice) stripeCheckoutMutation.mutate(selectedStripePrice.id); }}
                      disabled={isAnyPending || !selectedStripePrice} data-testid={`button-plan-${tier}`}>
                      {stripeCheckoutMutation.isPending
                        ? <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        : <CreditCard className="w-4 h-4 mr-2" />}
                      Começar teste grátis
                    </Button>
                  )}
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* AbacatePay Checkout Dialog */}
      <Dialog open={!!checkoutTarget} onOpenChange={(open) => { if (!open) setCheckoutTarget(null); }}>
        <DialogContent className="sm:max-w-md" data-testid="dialog-abacatepay-checkout">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-primary" />
              Checkout — {checkoutTarget?.productName}
            </DialogTitle>
            <DialogDescription>
              {checkoutTarget && (
                <span>
                  {formatCurrency(checkoutTarget.price)}/{checkoutTarget.interval === "yearly" ? "ano" : "mês"} via PIX ou cartão
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="ap-phone">Celular (com DDD) *</Label>
              <Input
                id="ap-phone"
                placeholder="(11) 99999-9999"
                value={phone}
                onChange={(e) => setPhone(formatPhone(e.target.value))}
                data-testid="input-ap-phone"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ap-cpf">CPF *</Label>
              <Input
                id="ap-cpf"
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => setCpf(formatCPF(e.target.value))}
                data-testid="input-ap-cpf"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-lg p-3">
              <ShieldCheck className="w-4 h-4 text-primary flex-shrink-0" />
              Seus dados são usados apenas para identificação do pagamento via AbacatePay.
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setCheckoutTarget(null)}
              disabled={abacateCheckoutMutation.isPending}>
              Cancelar
            </Button>
            <Button className="flex-1" onClick={handleAbacateConfirm}
              disabled={abacateCheckoutMutation.isPending} data-testid="button-confirm-checkout">
              {abacateCheckoutMutation.isPending ? (
                <><Loader2 className="w-4 h-4 animate-spin mr-2" />Aguarde...</>
              ) : (
                <><QrCode className="w-4 h-4 mr-2" />Ir para o Pagamento</>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {!isSubscribed && (
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground pt-2">
          <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-primary" />Dados seguros e criptografados</span>
          <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-primary" />Cancele quando quiser</span>
          <span className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-primary" />Suporte em português</span>
        </div>
      )}
    </div>
  );
}
