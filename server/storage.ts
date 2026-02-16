import {
  clients, services, professionals, appointments, payments, expenses,
  type Client, type Service, type Professional, type Appointment, type Payment, type Expense,
  type InsertClient, type InsertService, type InsertProfessional, type InsertAppointment, type InsertPayment, type InsertExpense,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, sql, desc, count, gte, inArray } from "drizzle-orm";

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

  getClientStats(clientId: number, userId: string): Promise<any>;
  getDashboardData(userId: string): Promise<any>;
  getReportsData(userId: string): Promise<any>;
  getProfessionalStats(userId: string): Promise<any>;

  getPublicServices(userId: string): Promise<Service[]>;
  getPublicProfessionals(userId: string): Promise<Array<{ id: number; name: string }>>;
  getBookedSlots(userId: string, date: string): Promise<Array<{ time: string; professionalId: number }>>;
  findClientByCpf(userId: string, cpf: string): Promise<Client | undefined>;
  getClientPendingPayments(userId: string, clientId: number): Promise<Array<{ id: number; date: string; serviceName: string }>>;
  findOrCreateClient(userId: string, name: string, phone: string): Promise<Client>;
  createPublicClient(userId: string, data: { name: string; cpf: string; phone?: string; email?: string; birthday?: string }): Promise<Client>;
  createPublicAppointment(data: InsertAppointment): Promise<Appointment>;
  getClientUpcomingAppointments(userId: string, clientId: number): Promise<Array<{ id: number; date: string; time: string; serviceName: string; professionalName: string; status: string }>>;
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

  async getClientStats(clientId: number, userId: string) {
    const clientAppointments = await db.select().from(appointments)
      .where(and(eq(appointments.userId, userId), eq(appointments.clientId, clientId)));
    const clientPayments = await db.select().from(payments)
      .where(and(eq(payments.userId, userId), eq(payments.clientId, clientId)));
    const allServices = await db.select().from(services).where(eq(services.userId, userId));
    const allProfessionals = await db.select().from(professionals).where(eq(professionals.userId, userId));

    const totalSpent = clientPayments.reduce((s, p) => s + Number(p.amount), 0);
    const completedAppointments = clientAppointments.filter((a) => a.status === "completed");
    const lastAppointment = completedAppointments.sort((a, b) => b.date.localeCompare(a.date))[0];

    const history = clientAppointments
      .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time))
      .map((a) => ({
        id: a.id,
        date: a.date,
        time: a.time,
        status: a.status,
        serviceName: allServices.find((s) => s.id === a.serviceId)?.name || "Servico",
        servicePrice: allServices.find((s) => s.id === a.serviceId)?.price || "0",
        professionalName: allProfessionals.find((p) => p.id === a.professionalId)?.name || "Profissional",
      }));

    return {
      totalSpent: totalSpent.toFixed(2),
      totalAppointments: clientAppointments.length,
      completedAppointments: completedAppointments.length,
      lastAppointment: lastAppointment ? lastAppointment.date : null,
      history,
    };
  }

  async getReportsData(userId: string) {
    const [allPayments, allExpenses, allAppointments, allServices] = await Promise.all([
      db.select().from(payments).where(eq(payments.userId, userId)),
      db.select().from(expenses).where(eq(expenses.userId, userId)),
      db.select().from(appointments).where(eq(appointments.userId, userId)),
      db.select().from(services).where(eq(services.userId, userId)),
    ]);

    const currentMonth = new Date().toISOString().split("T")[0].substring(0, 7);
    const monthPayments = allPayments.filter((p) => p.date.startsWith(currentMonth));
    const monthExpenses = allExpenses.filter((e) => e.date.startsWith(currentMonth));
    const monthRevenue = monthPayments.reduce((s, p) => s + Number(p.amount), 0);
    const monthExpenseTotal = monthExpenses.reduce((s, e) => s + Number(e.amount), 0);
    const monthProfit = monthRevenue - monthExpenseTotal;

    const today = new Date().toISOString().split("T")[0];
    const todayPayments = allPayments.filter((p) => p.date === today);
    const todayRevenue = todayPayments.reduce((s, p) => s + Number(p.amount), 0);

    const serviceCount: Record<number, { name: string; count: number; revenue: number }> = {};
    const completedApts = allAppointments.filter((a) => a.status === "completed");
    completedApts.forEach((a) => {
      const svc = allServices.find((s) => s.id === a.serviceId);
      if (svc) {
        if (!serviceCount[svc.id]) serviceCount[svc.id] = { name: svc.name, count: 0, revenue: 0 };
        serviceCount[svc.id].count++;
        serviceCount[svc.id].revenue += Number(svc.price);
      }
    });
    const popularServices = Object.values(serviceCount).sort((a, b) => b.count - a.count).slice(0, 10);

    const methodBreakdown: Record<string, number> = {};
    monthPayments.forEach((p) => {
      methodBreakdown[p.method] = (methodBreakdown[p.method] || 0) + Number(p.amount);
    });

    return {
      todayRevenue: todayRevenue.toFixed(2),
      monthRevenue: monthRevenue.toFixed(2),
      monthExpenses: monthExpenseTotal.toFixed(2),
      monthProfit: monthProfit.toFixed(2),
      popularServices,
      methodBreakdown,
    };
  }

  async getProfessionalStats(userId: string) {
    const [allAppointments, allProfessionals, allServices, allPayments] = await Promise.all([
      db.select().from(appointments).where(eq(appointments.userId, userId)),
      db.select().from(professionals).where(eq(professionals.userId, userId)),
      db.select().from(services).where(eq(services.userId, userId)),
      db.select().from(payments).where(eq(payments.userId, userId)),
    ]);

    const currentMonth = new Date().toISOString().split("T")[0].substring(0, 7);

    return allProfessionals.map((p) => {
      const profApts = allAppointments.filter((a) => a.professionalId === p.id);
      const profPayments = allPayments.filter((pay) => pay.professionalId === p.id);
      const completed = profApts.filter((a) => a.status === "completed");
      const monthCompleted = completed.filter((a) => a.date.startsWith(currentMonth));
      const totalRevenue = profPayments.reduce((s, pay) => s + Number(pay.amount), 0);
      const monthRevenue = profPayments.filter((pay) => pay.date.startsWith(currentMonth)).reduce((s, pay) => s + Number(pay.amount), 0);
      const commission = monthRevenue * Number(p.commissionPercent) / 100;

      return {
        id: p.id,
        name: p.name,
        phone: p.phone,
        email: p.email,
        commissionPercent: p.commissionPercent,
        totalAppointments: profApts.length,
        completedAppointments: completed.length,
        monthCompletedAppointments: monthCompleted.length,
        totalRevenue: totalRevenue.toFixed(2),
        monthRevenue: monthRevenue.toFixed(2),
        monthCommission: commission.toFixed(2),
      };
    });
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

  async getPublicServices(userId: string) {
    return db.select().from(services).where(eq(services.userId, userId)).orderBy(services.name);
  }

  async getPublicProfessionals(userId: string) {
    const profs = await db.select({ id: professionals.id, name: professionals.name })
      .from(professionals).where(eq(professionals.userId, userId)).orderBy(professionals.name);
    return profs;
  }

  async getBookedSlots(userId: string, date: string) {
    const booked = await db.select({ time: appointments.time, professionalId: appointments.professionalId })
      .from(appointments)
      .where(and(
        eq(appointments.userId, userId),
        eq(appointments.date, date),
        sql`${appointments.status} NOT IN ('cancelled')`
      ));
    return booked;
  }

  async findClientByCpf(userId: string, cpf: string) {
    const [c] = await db.select().from(clients)
      .where(and(eq(clients.userId, userId), eq(clients.cpf, cpf)));
    return c;
  }

  async getClientPendingPayments(userId: string, clientId: number) {
    const completedAppointments = await db.select({
      id: appointments.id,
      date: appointments.date,
      serviceId: appointments.serviceId,
    })
      .from(appointments)
      .where(and(
        eq(appointments.userId, userId),
        eq(appointments.clientId, clientId),
        eq(appointments.status, "completed"),
      ));

    const unpaid: Array<{ id: number; date: string; serviceName: string }> = [];
    for (const apt of completedAppointments) {
      const [payment] = await db.select({ id: payments.id })
        .from(payments)
        .where(eq(payments.appointmentId, apt.id));
      if (!payment) {
        const [svc] = await db.select({ name: services.name })
          .from(services).where(eq(services.id, apt.serviceId));
        unpaid.push({ id: apt.id, date: apt.date, serviceName: svc?.name || "Servico" });
      }
    }
    return unpaid;
  }

  async createPublicClient(userId: string, data: { name: string; cpf: string; phone?: string; email?: string; birthday?: string }) {
    const [c] = await db.insert(clients).values({
      userId,
      name: data.name,
      cpf: data.cpf,
      phone: data.phone || null,
      email: data.email || null,
      birthday: data.birthday || null,
    }).returning();
    return c;
  }

  async findOrCreateClient(userId: string, name: string, phone: string) {
    if (phone) {
      const [existing] = await db.select().from(clients)
        .where(and(eq(clients.userId, userId), eq(clients.phone, phone)));
      if (existing) return existing;
    }
    const [newClient] = await db.insert(clients).values({ userId, name, phone: phone || null }).returning();
    return newClient;
  }

  async createPublicAppointment(data: InsertAppointment) {
    const [a] = await db.insert(appointments).values(data).returning();
    return a;
  }

  async getClientUpcomingAppointments(userId: string, clientId: number) {
    const today = new Date().toISOString().split("T")[0];
    const rows = await db.select({
      id: appointments.id,
      date: appointments.date,
      time: appointments.time,
      status: appointments.status,
      serviceName: services.name,
      professionalName: professionals.name,
    })
      .from(appointments)
      .innerJoin(services, eq(services.id, appointments.serviceId))
      .innerJoin(professionals, eq(professionals.id, appointments.professionalId))
      .where(and(
        eq(appointments.userId, userId),
        eq(appointments.clientId, clientId),
        gte(appointments.date, today),
        inArray(appointments.status, ["pending", "confirmed"]),
      ))
      .orderBy(appointments.date, appointments.time);
    return rows;
  }
}

export const storage = new DatabaseStorage();
