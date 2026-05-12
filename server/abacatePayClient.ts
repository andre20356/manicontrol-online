import { createRequire } from "module";
const require = createRequire(import.meta.url);
const AbacatePaySDK: (apiKey: string) => any = require("abacatepay-nodejs-sdk").default;

const PLANS = {
  pro: {
    monthly: { externalId: "MANICONTROL-PRO-MONTHLY", name: "ManiControl Pro — Mensal", price: 4990 },
    yearly:  { externalId: "MANICONTROL-PRO-ANUAL",   name: "ManiControl Pro — Anual",  price: 29790 },
  },
  premium: {
    monthly: { externalId: "MANICONTROL-PREMIUM-MONTHLY", name: "ManiControl Premium — Mensal", price: 9990 },
    yearly:  { externalId: "MANICONTROL-PREMIUM-ANUAL",   name: "ManiControl Premium — Anual",  price: 79090 },
  },
} as const;

export type PlanTier = keyof typeof PLANS;
export type PlanInterval = "monthly" | "yearly";

export function getPlanInfo(tier: PlanTier, interval: PlanInterval) {
  return PLANS[tier][interval];
}

export function getAbacateClient() {
  const apiKey = process.env.ABACATEPAY_API_KEY;
  if (!apiKey) throw new Error("ABACATEPAY_API_KEY not set");
  return AbacatePaySDK(apiKey);
}
