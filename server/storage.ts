import {
  clients, services, professionals, appointments, payments, expenses,
  type Client, type Service, type Professional, type Appointment, type Payment, type Expense,
  type InsertClient, type InsertService, type InsertProfessional, type InsertAppointment, type InsertPayment, type InsertExpense,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, sql, desc, count } from "drizzle-orm";

export interface IStorage {
  getClients(userId: string): Promise<Client[]>;
  getClient(id: number, userId: string): Promise<Client | undefined>;
  createClient(data: InsertClient): Promise<Client>;
  updateClient(id: number, userId: string, data: Partial<InsertClient>): Promise<Client | undefined>;
  deleteClient(id: number, userId: string): Promise<void>;

  getServices(userId: string): Promise<Service[]>;
  createService(data: InsertService): Promise<Service>;
  updateService(id: number, userId: string, data: Partial<InsertService>): Promise<Service | undefined>;
  deleteService(id: number, userId: string): Promise<void>;

  getProfessionals(userId: string): Promise<Professional[]>;
  createProfessional(data: InsertProfessional): Promise<Professional>;
  updateProfessional(id: number, userId: string, data: Partial<InsertProfessional>): Promise<Professional | undefined>;
  deleteProfessional(id: number, userId: string): Promise<void>;

  getAppointments(userId: string): Promise<Appointment[]>;
  createAppointment(data: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: number, userId: string, data: Partial<InsertAppointment>): Promise<Appointment | undefined>;
  deleteAppointment(id: number, userId: string): Promise<void>;

  getPayments(userId: string): Promise<Payment[]>;
  createPayment(data: InsertPayment): Promise<Payment>;

  getExpenses(userId: string): Promise<Expense[]>;
  createExpense(data: InsertExpense): Promise<Expense>;
  deleteExpense(id: number, userId: string): Promise<void>;

  getDashboardData(userId: string): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  async getClients(userId: string) {
    return db.select().from(clients).where(eq(clients.userId, userId)).orderBy(clients.name);
  }
  async getClient(id: number, userId: string) {
    const [c] = await db.select().from(clients).where(and(eq(clients.id, id), eq(clients.userId, userId)));
    return c;
  }
  async createClient(data: InsertClient) {
    const [c] = await db.insert(clients).values(data).returning();
    return c;
  }
  async updateClient(id: number, userId: string, data: Partial<InsertClient>) {
    const [c] = await db.update(clients).set(data).where(and(eq(clients.id, id), eq(clients.userId, userId))).returning();
    return c;
  }
  async deleteClient(id: number, userId: string) {
    await db.delete(clients).where(and(eq(clients.id, id), eq(clients.userId, userId)));
  }

  async getServices(userId: string) {
    return db.select().from(services).where(eq(services.userId, userId)).orderBy(services.name);
  }
  async createService(data: InsertService) {
    const [s] = await db.insert(services).values(data).returning();
    return s;
  }
  async updateService(id: number, userId: string, data: Partial<InsertService>) {
    const [s] = await db.update(services).set(data).where(and(eq(services.id, id), eq(services.userId, userId))).returning();
    return s;
  }
  async deleteService(id: number, userId: string) {
    await db.delete(services).where(and(eq(services.id, id), eq(services.userId, userId)));
  }

  async getProfessionals(userId: string) {
    return db.select().from(professionals).where(eq(professionals.userId, userId)).orderBy(professionals.name);
  }
  async createProfessional(data: InsertProfessional) {
    const [p] = await db.insert(professionals).values(data).returning();
    return p;
  }
  async updateProfessional(id: number, userId: string, data: Partial<InsertProfessional>) {
    const [p] = await db.update(professionals).set(data).where(and(eq(professionals.id, id), eq(professionals.userId, userId))).returning();
    return p;
  }
  async deleteProfessional(id: number, userId: string) {
    await db.delete(professionals).where(and(eq(professionals.id, id), eq(professionals.userId, userId)));
  }

  async getAppointments(userId: string) {
    return db.select().from(appointments).where(eq(appointments.userId, userId)).orderBy(desc(appointments.date));
  }
  async createAppointment(data: InsertAppointment) {
    const [a] = await db.insert(appointments).values(data).returning();
    return a;
  }
  async updateAppointment(id: number, userId: string, data: Partial<InsertAppointment>) {
    const [a] = await db.update(appointments).set(data).where(and(eq(appointments.id, id), eq(appointments.userId, userId))).returning();
    return a;
  }
  async deleteAppointment(id: number, userId: string) {
    await db.delete(appointments).where(and(eq(appointments.id, id), eq(appointments.userId, userId)));
  }

  async getPayments(userId: string) {
    return db.select().from(payments).where(eq(payments.userId, userId)).orderBy(desc(payments.date));
  }
  async createPayment(data: InsertPayment) {
    const [p] = await db.insert(payments).values(data).returning();
    return p;
  }

  async getExpenses(userId: string) {
    return db.select().from(expenses).where(eq(expenses.userId, userId)).orderBy(desc(expenses.date));
  }
  async createExpense(data: InsertExpense) {
    const [e] = await db.insert(expenses).values(data).returning();
    return e;
  }
  async deleteExpense(id: number, userId: string) {
    await db.delete(expenses).where(and(eq(expenses.id, id), eq(expenses.userId, userId)));
  }

  async getDashboardData(userId: string) {
    const today = new Date().toISOString().split("T")[0];
    const currentMonth = today.substring(0, 7);

    const [allAppointments, allPayments, allClients, allProfessionals, allServices] = await Promise.all([
      db.select().from(appointments).where(eq(appointments.userId, userId)),
      db.select().from(payments).where(eq(payments.userId, userId)),
      db.select().from(clients).where(eq(clients.userId, userId)),
      db.select().from(professionals).where(eq(professionals.userId, userId)),
      db.select().from(services).where(eq(services.userId, userId)),
    ]);

    const todayAppointments = allAppointments.filter((a) => a.date === today);
    const todayPayments = allPayments.filter((p) => p.date === today);
    const monthPayments = allPayments.filter((p) => p.date.startsWith(currentMonth));

    const todayRevenue = todayPayments.reduce((s, p) => s + Number(p.amount), 0).toFixed(2);
    const monthRevenue = monthPayments.reduce((s, p) => s + Number(p.amount), 0).toFixed(2);

    const upcomingAppointments = todayAppointments
      .filter((a) => a.status !== "cancelled")
      .sort((a, b) => a.time.localeCompare(b.time))
      .slice(0, 5)
      .map((a) => ({
        id: a.id,
        clientName: allClients.find((c) => c.id === a.clientId)?.name || "Cliente",
        serviceName: allServices.find((s) => s.id === a.serviceId)?.name || "Servico",
        professionalName: allProfessionals.find((p) => p.id === a.professionalId)?.name || "Profissional",
        time: a.time,
        status: a.status,
      }));

    const days = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"];
    const weeklyRevenue: { day: string; revenue: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const dayPayments = allPayments.filter((p) => p.date === dateStr);
      weeklyRevenue.push({
        day: days[d.getDay()],
        revenue: dayPayments.reduce((s, p) => s + Number(p.amount), 0),
      });
    }

    const profCompletedCount: Record<string, number> = {};
    allAppointments
      .filter((a) => a.status === "completed")
      .forEach((a) => {
        profCompletedCount[a.professionalId] = (profCompletedCount[a.professionalId] || 0) + 1;
      });
    const topProfessionals = allProfessionals
      .map((p) => ({ name: p.name, total: profCompletedCount[p.id] || 0 }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    return {
      todayAppointments: todayAppointments.length,
      todayRevenue,
      monthRevenue,
      totalClients: allClients.length,
      upcomingAppointments,
      weeklyRevenue,
      topProfessionals,
    };
  }
}

export const storage = new DatabaseStorage();
