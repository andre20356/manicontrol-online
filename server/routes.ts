import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { z } from "zod";
import {
  insertClientSchema, insertServiceSchema, insertProfessionalSchema,
  insertAppointmentSchema, insertPaymentSchema, insertExpenseSchema,
} from "@shared/schema";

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
  await setupAuth(app);
  registerAuthRoutes(app);

  function getUserId(req: any): string {
    return req.user?.claims?.sub;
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
      const data = await storage.createProfessional(parsed.data);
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
      const data = await storage.createAppointment(parsed.data);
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
        res.json({ found: true, blocked: false, client: { id: client.id, name: client.name } });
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
