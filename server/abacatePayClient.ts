import { AbacatePay } from "@abacatepay/sdk";

const PLANS = {
  pro: {
    monthly: { id: "MANICONTROL-PRO-MONTHLY", name: "ManiControl Pro — Mensal", price: 4990 },
    yearly:  { id: "MANICONTROL-PRO-ANUAL",   name: "ManiControl Pro — Anual",  price: 29790 },
  },
  premium: {
    monthly: { id: "MANICONTROL-PREMIUM-MONTHLY", name: "ManiControl Premium — Mensal", price: 9990 },
    yearly:  { id: "MANICONTROL-PREMIUM-ANUAL",   name: "ManiControl Premium — Anual",  price: 79090 },
  },
} as const;

export type PlanTier = keyof typeof PLANS;
export type PlanInterval = "monthly" | "yearly";

export function getPlanInfo(tier: PlanTier, interval: PlanInterval) {
  return PLANS[tier][interval];
}

export function getAbacateClient() {
  const secret = process.env.ABACATEPAY_API_KEY;
  if (!secret) throw new Error("ABACATEPAY_API_KEY not set");
  return AbacatePay({ secret });
}
