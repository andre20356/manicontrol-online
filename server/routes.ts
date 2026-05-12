import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupCustomAuth, registerCustomAuthRoutes, isAuthenticated } from "./customAuth";
import { z } from "zod";
import {
  insertClientSchema, insertServiceSchema, insertProfessionalSchema,
  insertAppointmentSchema, insertPaymentSchema, insertExpenseSchema,
} from "@shared/schema";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import { getAbacateClient, getPlanInfo, type PlanTier, type PlanInterval } from "./abacatePayClient";
import { users } from "@shared/schema";
import { db } from "./db";
import { eq, sql } from "drizzle-orm";

function cleanEmptyStrings(obj: Record<string, any>): Record<string, any> {
  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(obj)) {
    cleaned[key] = value === "" ? null : value;
  }
  return cleaned;
}

function validate<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; error: string } {
  const cleaned = typeof data === "object" && data !== null ? cleanEmptyStrings(data as Record<string, any>) : data;
  const result = schema.safeParse(cleaned);
  if (!result.success) {
    return { success: false, error: result.error.issues.map((i) => i.message).join(", ") };
  }
  return { success: true, data: result.data };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupCustomAuth(app);
  registerCustomAuthRoutes(app);

  function getUserId(req: any): string {
    return (req.session as any)?.userId || req.user?.id;
  }

  app.get("/api/dashboard", isAuthenticated, async (req, res) => {
    try {
      const data = await storage.getDashboardData(getUserId(req));
      res.json(data);
    } catch (error) {
      console.error("Dashboard error:", error);
      res.status(500).json({ message: "Failed to load dashboard" });
    }
  });

  app.get("/api/clients", isAuthenticated, async (req, res) => {
    const data = await storage.getClients(getUserId(req));
    res.json(data);
  });

  app.post("/api/clients", isAuthenticated, async (req, res) => {
    const parsed = validate(insertClientSchema, { ...req.body, userId: getUserId(req) });
    if (!parsed.success) {
      console.error("Client validation error:", parsed.error);
      return res.status(400).json({ message: parsed.error });
    }
    try {
      const data = await storage.createClient(parsed.data);
      res.status(201).json(data);
    } catch (error) {
      console.error("Client create error:", error);
      res.status(400).json({ message: "Failed to create client" });
    }
  });

  app.patch("/api/clients/:id", isAuthenticated, async (req, res) => {
    try {
      const data = await storage.updateClient(Number(req.params.id), getUserId(req), req.body);
      if (!data) return res.status(404).json({ message: "Client not found" });
      res.json(data);
    } catch (error) {
      res.status(400).json({ message: "Failed to update client" });
    }
  });

  app.delete("/api/clients/:id", isAuthenticated, async (req, res) => {
    await storage.deleteClient(Number(req.params.id), getUserId(req));
    res.status(204).end();
  });

  app.get("/api/services", isAuthenticated, async (req, res) => {
    const data = await storage.getServices(getUserId(req));
    res.json(data);
  });

  app.post("/api/services", isAuthenticated, async (req, res) => {
    const parsed = validate(insertServiceSchema, { ...req.body, userId: getUserId(req) });
    if (!parsed.success) return res.status(400).json({ message: parsed.error });
    try {
      const data = await storage.createService(parsed.data);
      res.status(201).json(data);
    } catch (error) {
      res.status(400).json({ message: "Failed to create service" });
    }
  });

  app.patch("/api/services/:id", isAuthenticated, async (req, res) => {
    try {
      const data = await storage.updateService(Number(req.params.id), getUserId(req), req.body);
      if (!data) return res.status(404).json({ message: "Service not found" });
      res.json(data);
    } catch (error) {
      res.status(400).json({ message: "Failed to update service" });
    }
  });

  app.delete("/api/services/:id", isAuthenticated, async (req, res) => {
    await storage.deleteService(Number(req.params.id), getUserId(req));
    res.status(204).end();
  });

  app.get("/api/professionals", isAuthenticated, async (req, res) => {
    const data = await storage.getProfessionals(getUserId(req));
    res.json(data);
  });

  app.post("/api/professionals", isAuthenticated, async (req, res) => {
    const parsed = validate(insertProfessionalSchema, { ...req.body, userId: getUserId(req) });
    if (!parsed.success) return res.status(400).json({ message: parsed.error });
    try {
      const data = await storage.createProfessional({ ...parsed.data, commissionPercent: parsed.data.commissionPercent ?? "30" });
      res.status(201).json(data);
    } catch (error) {
      res.status(400).json({ message: "Failed to create professional" });
    }
  });

  app.patch("/api/professionals/:id", isAuthenticated, async (req, res) => {
    try {
      const data = await storage.updateProfessional(Number(req.params.id), getUserId(req), req.body);
      if (!data) return res.status(404).json({ message: "Professional not found" });
      res.json(data);
    } catch (error) {
      res.status(400).json({ message: "Failed to update professional" });
    }
  });

  app.delete("/api/professionals/:id", isAuthenticated, async (req, res) => {
    await storage.deleteProfessional(Number(req.params.id), getUserId(req));
    res.status(204).end();
  });

  app.get("/api/appointments", isAuthenticated, async (req, res) => {
    const data = await storage.getAppointments(getUserId(req));
    res.json(data);
  });

  app.post("/api/appointments", isAuthenticated, async (req, res) => {
    const parsed = validate(insertAppointmentSchema, { ...req.body, userId: getUserId(req) });
    if (!parsed.success) return res.status(400).json({ message: parsed.error });
    try {
      const data = await storage.createAppointment({ ...parsed.data, status: parsed.data.status ?? "pending" });
      res.status(201).json(data);
    } catch (error) {
      res.status(400).json({ message: "Failed to create appointment" });
    }
  });

  app.patch("/api/appointments/:id", isAuthenticated, async (req, res) => {
    try {
      const data = await storage.updateAppointment(Number(req.params.id), getUserId(req), req.body);
      if (!data) return res.status(404).json({ message: "Appointment not found" });
      res.json(data);
    } catch (error) {
      res.status(400).json({ message: "Failed to update appointment" });
    }
  });

  app.delete("/api/appointments/:id", isAuthenticated, async (req, res) => {
    await storage.deleteAppointment(Number(req.params.id), getUserId(req));
    res.status(204).end();
  });

  app.get("/api/payments", isAuthenticated, async (req, res) => {
    const data = await storage.getPayments(getUserId(req));
    res.json(data);
  });

  app.post("/api/payments", isAuthenticated, async (req, res) => {
    const parsed = validate(insertPaymentSchema, { ...req.body, userId: getUserId(req) });
    if (!parsed.success) return res.status(400).json({ message: parsed.error });
    try {
      const data = await storage.createPayment(parsed.data);
      res.status(201).json(data);
    } catch (error) {
      res.status(400).json({ message: "Failed to create payment" });
    }
  });

  app.get("/api/clients/:id/stats", isAuthenticated, async (req, res) => {
    try {
      const data = await storage.getClientStats(Number(req.params.id), getUserId(req));
      res.json(data);
    } catch (error) {
      console.error("Client stats error:", error);
      res.status(500).json({ message: "Failed to load client stats" });
    }
  });

  app.get("/api/reports", isAuthenticated, async (req, res) => {
    try {
      const data = await storage.getReportsData(getUserId(req));
      res.json(data);
    } catch (error) {
      console.error("Reports error:", error);
      res.status(500).json({ message: "Failed to load reports" });
    }
  });

  app.get("/api/professional-stats", isAuthenticated, async (req, res) => {
    try {
      const data = await storage.getProfessionalStats(getUserId(req));
      res.json(data);
    } catch (error) {
      console.error("Professional stats error:", error);
      res.status(500).json({ message: "Failed to load professional stats" });
    }
  });

  app.get("/api/expenses", isAuthenticated, async (req, res) => {
    const data = await storage.getExpenses(getUserId(req));
    res.json(data);
  });

  app.post("/api/expenses", isAuthenticated, async (req, res) => {
    const parsed = validate(insertExpenseSchema, { ...req.body, userId: getUserId(req) });
    if (!parsed.success) return res.status(400).json({ message: parsed.error });
    try {
      const data = await storage.createExpense(parsed.data);
      res.status(201).json(data);
    } catch (error) {
      res.status(400).json({ message: "Failed to create expense" });
    }
  });

  app.delete("/api/expenses/:id", isAuthenticated, async (req, res) => {
    await storage.deleteExpense(Number(req.params.id), getUserId(req));
    res.status(204).end();
  });

  app.get("/api/public/booking/:userId/services", async (req, res) => {
    try {
      const data = await storage.getPublicServices(req.params.userId);
      res.json(data.map(s => ({ id: s.id, name: s.name, category: s.category, duration: s.duration, price: s.price })));
    } catch (error) {
      res.status(500).json({ message: "Failed to load services" });
    }
  });

  app.get("/api/public/booking/:userId/professionals", async (req, res) => {
    try {
      const data = await storage.getPublicProfessionals(req.params.userId);
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Failed to load professionals" });
    }
  });

  app.get("/api/public/booking/:userId/slots", async (req, res) => {
    try {
      const date = req.query.date as string;
      if (!date) return res.status(400).json({ message: "Date is required" });
      const booked = await storage.getBookedSlots(req.params.userId, date);
      res.json(booked);
    } catch (error) {
      res.status(500).json({ message: "Failed to load slots" });
    }
  });

  app.post("/api/public/booking/:userId/lookup", async (req, res) => {
    try {
      const { cpf } = req.body;
      if (!cpf) return res.status(400).json({ message: "CPF obrigatorio" });
      const cleanCpf = String(cpf).replace(/\D/g, "");
      if (cleanCpf.length !== 11) return res.status(400).json({ message: "CPF invalido" });
      const client = await storage.findClientByCpf(req.params.userId, cleanCpf);
      if (client) {
        const pending = await storage.getClientPendingPayments(req.params.userId, client.id);
        if (pending.length > 0) {
          return res.json({ found: true, blocked: true, client: { id: client.id, name: client.name }, pendingCount: pending.length });
        }
        const upcoming = await storage.getClientUpcomingAppointments(req.params.userId, client.id);
        res.json({ found: true, blocked: false, client: { id: client.id, name: client.name }, appointments: upcoming });
      } else {
        res.json({ found: false });
      }
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar cliente" });
    }
  });

  app.post("/api/public/booking/:userId/register", async (req, res) => {
    try {
      const { name, cpf, phone, email, birthday } = req.body;
      if (!name || !cpf) return res.status(400).json({ message: "Nome e CPF obrigatorios" });
      const cleanCpf = String(cpf).replace(/\D/g, "");
      if (cleanCpf.length !== 11) return res.status(400).json({ message: "CPF invalido" });
      const cleanName = String(name).trim().slice(0, 100);
      if (!cleanName) return res.status(400).json({ message: "Nome invalido" });
      const userId = req.params.userId;
      const existing = await storage.findClientByCpf(userId, cleanCpf);
      if (existing) return res.status(409).json({ message: "Cliente ja cadastrado com este CPF" });
      const client = await storage.createPublicClient(userId, {
        name: cleanName,
        cpf: cleanCpf,
        phone: phone ? String(phone).replace(/\D/g, "").slice(0, 15) : undefined,
        email: email ? String(email).trim().slice(0, 200) : undefined,
        birthday: birthday || undefined,
      });
      res.status(201).json({ client: { id: client.id, name: client.name } });
    } catch (error) {
      console.error("Public register error:", error);
      res.status(500).json({ message: "Erro ao cadastrar cliente" });
    }
  });

  // === Stripe Routes ===

  app.get("/api/stripe/publishable-key", async (_req, res) => {
    try {
      const key = await getStripePublishableKey();
      res.json({ publishableKey: key });
    } catch (error) {
      console.error("Stripe publishable key error:", error);
      res.status(500).json({ message: "Failed to get Stripe key" });
    }
  });

  app.get("/api/stripe/products", async (_req, res) => {
    try {
      const result = await db.execute(sql`
        SELECT 
          p.id as product_id,
          p.name as product_name,
          p.description as product_description,
          p.metadata as product_metadata,
          pr.id as price_id,
          pr.unit_amount,
          pr.currency,
          pr.recurring,
          pr.active as price_active
        FROM stripe.products p
        LEFT JOIN stripe.prices pr ON pr.product = p.id AND pr.active = true
        WHERE p.active = true
          AND p.metadata->>'tier' IS NOT NULL
        ORDER BY (p.metadata->>'order')::int ASC, pr.unit_amount ASC NULLS LAST
      `);

      const productsMap = new Map();
      for (const row of result.rows) {
        const r = row as any;
        if (!productsMap.has(r.product_id)) {
          productsMap.set(r.product_id, {
            id: r.product_id,
            name: r.product_name,
            description: r.product_description,
            metadata: r.product_metadata,
            prices: [],
          });
        }
        if (r.price_id) {
          productsMap.get(r.product_id).prices.push({
            id: r.price_id,
            unitAmount: r.unit_amount,
            currency: r.currency,
            recurring: r.recurring,
          });
        }
      }

      const tierMap = new Map<string, any>();
      for (const product of Array.from(productsMap.values())) {
        const meta = typeof product.metadata === 'string' ? JSON.parse(product.metadata) : product.metadata;
        const tier = meta?.tier;
        if (tier) {
          if (!tierMap.has(tier) || product.id > (tierMap.get(tier)?.id || '')) {
            tierMap.set(tier, product);
          }
        }
      }

      res.json(Array.from(tierMap.values()));
    } catch (error) {
      console.error("Stripe products error:", error);
      res.status(500).json({ message: "Failed to load products" });
    }
  });

  app.get("/api/stripe/subscription", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const [user] = await db.select().from(users).where(eq(users.id, userId));
      if (!user?.stripeSubscriptionId) {
        return res.json({ subscription: null });
      }
      const result = await db.execute(
        sql`SELECT * FROM stripe.subscriptions WHERE id = ${user.stripeSubscriptionId}`
      );
      res.json({ subscription: result.rows[0] || null });
    } catch (error) {
      console.error("Subscription error:", error);
      res.status(500).json({ message: "Failed to load subscription" });
    }
  });

  app.post("/api/stripe/checkout", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const { priceId } = req.body;
      if (!priceId) return res.status(400).json({ message: "priceId is required" });

      const stripe = await getUncachableStripeClient();
      const [user] = await db.select().from(users).where(eq(users.id, userId));

      let customerId = user.stripeCustomerId;
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email || undefined,
          metadata: { userId },
        });
        customerId = customer.id;
        await db.update(users).set({ stripeCustomerId: customerId }).where(eq(users.id, userId));
      }

      const session = await stripe.checkout.sessions.create({
        customer: customerId,
        payment_method_types: ['card'],
        line_items: [{ price: priceId, quantity: 1 }],
        mode: 'subscription',
        subscription_data: {
          trial_period_days: 30,
        },
        success_url: `${req.protocol}://${req.get('host')}/planos?success=true`,
        cancel_url: `${req.protocol}://${req.get('host')}/planos?canceled=true`,
      });

      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Checkout error:", error);
      res.status(500).json({ message: "Failed to create checkout session" });
    }
  });

  app.post("/api/stripe/portal", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const [user] = await db.select().from(users).where(eq(users.id, userId));

      if (!user.stripeCustomerId) {
        return res.status(400).json({ message: "No Stripe customer found" });
      }

      const stripe = await getUncachableStripeClient();
      const session = await stripe.billingPortal.sessions.create({
        customer: user.stripeCustomerId,
        return_url: `${req.protocol}://${req.get('host')}/planos`,
      });

      res.json({ url: session.url });
    } catch (error) {
      console.error("Portal error:", error);
      res.status(500).json({ message: "Failed to create portal session" });
    }
  });

  // === End Stripe Routes ===

  // === AbacatePay Routes ===

  app.post("/api/abacatepay/checkout", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const { tier, interval } = req.body as { tier: PlanTier; interval: PlanInterval };

      if (!tier || !interval || !["pro", "premium"].includes(tier) || !["monthly", "yearly"].includes(interval)) {
        return res.status(400).json({ message: "tier e interval sao obrigatorios (pro/premium, monthly/yearly)" });
      }

      const [user] = await db.select().from(users).where(eq(users.id, userId));
      if (!user) return res.status(404).json({ message: "Usuario nao encontrado" });

      const abacate = getAbacateClient();
      const plan = getPlanInfo(tier, interval);
      const host = `${req.protocol}://${req.get("host")}`;

      let customerId: string | undefined;

      if (user.abacatepayCustomerId) {
        customerId = user.abacatepayCustomerId;
      } else if (user.email) {
        try {
          const customerRes = await (abacate as any).customers.create({
            name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email,
            email: user.email,
          });
          customerId = customerRes?.data?.id;
          if (customerId) {
            await db.update(users).set({ abacatepayCustomerId: customerId }).where(eq(users.id, userId));
          }
        } catch {
          // proceed without customer id
        }
      }

      const { phone, taxId } = req.body as { phone?: string; taxId?: string };

      const billingPayload: any = {
        frequency: "ONE_TIME",
        methods: ["PIX"],
        products: [{ externalId: plan.externalId, name: plan.name, quantity: 1, price: plan.price }],
        returnUrl: `${host}/planos`,
        completionUrl: `${host}/planos?ap_success=1&tier=${tier}&interval=${interval}`,
        metadata: { userId, tier, interval },
        customer: {
          name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email || "Cliente",
          email: user.email || "",
          cellphone: phone || "",
          taxId: taxId || "",
        },
      };

      const billing = await (abacate as any).billing.create(billingPayload);
      console.log("AbacatePay billing raw response:", JSON.stringify(billing));

      const url = billing?.data?.url || billing?.url || billing?.checkoutUrl;

      if (!url) {
        console.error("AbacatePay: URL nao encontrada na resposta:", JSON.stringify(billing));
        return res.status(500).json({ message: "Nao foi possivel criar o checkout AbacatePay", detail: billing?.error || billing });
      }

      await db.update(users).set({ abacatepayBillingId: billing?.data?.id }).where(eq(users.id, userId));

      res.json({ url });
    } catch (error: any) {
      console.error("AbacatePay checkout error:", error?.message || error);
      res.status(500).json({ message: "Erro ao criar checkout AbacatePay" });
    }
  });

  app.get("/api/abacatepay/subscription", isAuthenticated, async (req, res) => {
    try {
      const userId = getUserId(req);
      const [user] = await db.select().from(users).where(eq(users.id, userId));
      if (!user) return res.status(404).json({ message: "Usuario nao encontrado" });

      res.json({
        status: user.abacatepaySubscriptionStatus || null,
        tier: user.abacatepaySubscriptionTier || null,
        interval: user.abacatepaySubscriptionInterval || null,
      });
    } catch (error) {
      console.error("AbacatePay subscription fetch error:", error);
      res.status(500).json({ message: "Erro ao buscar assinatura" });
    }
  });

  app.post("/api/abacatepay/webhook", async (req, res) => {
    try {
      const event = req.body;
      const eventType: string = event?.event || event?.type || "";
      console.log("AbacatePay webhook:", eventType, JSON.stringify(event).slice(0, 400));

      const ACTIVATION_EVENTS = [
        "checkout.completed",
        "subscription.completed",
        "subscription.renewed",
      ];

      const isActivation = ACTIVATION_EVENTS.includes(eventType);

      if (isActivation) {
        const metadata = event?.data?.metadata || event?.metadata || {};
        const userId: string | undefined = metadata?.userId;

        if (userId) {
          const tier = metadata?.tier || "pro";
          const interval = metadata?.interval || "monthly";

          await db.update(users).set({
            abacatepaySubscriptionStatus: "active",
            abacatepaySubscriptionTier: tier,
            abacatepaySubscriptionInterval: interval,
          }).where(eq(users.id, userId));

          console.log(`AbacatePay [${eventType}]: plano ${tier}/${interval} ativado para userId=${userId}`);
        } else {
          console.warn("AbacatePay webhook: userId ausente no metadata", metadata);
        }
      } else if (eventType === "subscription.cancelled") {
        const metadata = event?.data?.metadata || event?.metadata || {};
        const userId: string | undefined = metadata?.userId;
        if (userId) {
          await db.update(users).set({ abacatepaySubscriptionStatus: "cancelled" }).where(eq(users.id, userId));
          console.log(`AbacatePay: assinatura cancelada para userId=${userId}`);
        }
      }

      res.json({ received: true });
    } catch (error) {
      console.error("AbacatePay webhook error:", error);
      res.status(500).json({ message: "Webhook error" });
    }
  });

  // === End AbacatePay Routes ===

  app.post("/api/public/booking/:userId", async (req, res) => {
    try {
      const { clientId, serviceId, professionalId, date, time } = req.body;
      if (!clientId || !serviceId || !professionalId || !date || !time) {
        return res.status(400).json({ message: "Todos os campos sao obrigatorios" });
      }
      const userId = req.params.userId;
      const svcId = Number(serviceId);
      const profId = Number(professionalId);
      const cId = Number(clientId);

      const clientRecord = await storage.getClient(cId, userId);
      if (!clientRecord) {
        return res.status(400).json({ message: "Cliente invalido" });
      }

      const userServices = await storage.getPublicServices(userId);
      if (!userServices.find(s => s.id === svcId)) {
        return res.status(400).json({ message: "Servico invalido" });
      }
      const userProfs = await storage.getPublicProfessionals(userId);
      if (!userProfs.find(p => p.id === profId)) {
        return res.status(400).json({ message: "Profissional invalido" });
      }

      const bookedSlots = await storage.getBookedSlots(userId, date);
      const isSlotTaken = bookedSlots.some(b => b.time === time && b.professionalId === profId);
      if (isSlotTaken) {
        return res.status(409).json({ message: "Horario ja ocupado. Escolha outro horario." });
      }

      const appointment = await storage.createPublicAppointment({
        userId,
        clientId: cId,
        serviceId: svcId,
        professionalId: profId,
        date,
        time,
        status: "pending",
        notes: "Agendado online",
      });
      res.status(201).json({ success: true, appointment });
    } catch (error) {
      console.error("Public booking error:", error);
      res.status(500).json({ message: "Erro ao criar agendamento" });
    }
  });

  return httpServer;
}
