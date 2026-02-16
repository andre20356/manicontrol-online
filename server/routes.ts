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

  return httpServer;
}
