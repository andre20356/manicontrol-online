import { pgTable, text, varchar, integer, decimal, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";
import { users } from "./models/auth";

export const clients = pgTable("clients", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  cpf: text("cpf"),
  phone: text("phone"),
  email: text("email"),
  birthday: date("birthday"),
  notes: text("notes"),
  photoUrl: text("photo_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const services = pgTable("services", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  category: text("category").notNull(),
  duration: integer("duration").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
});

export const professionals = pgTable("professionals", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email"),
  commissionPercent: decimal("commission_percent", { precision: 5, scale: 2 }).notNull().default("30"),
});

export const appointments = pgTable("appointments", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id),
  clientId: integer("client_id").notNull().references(() => clients.id),
  serviceId: integer("service_id").notNull().references(() => services.id),
  professionalId: integer("professional_id").notNull().references(() => professionals.id),
  date: date("date").notNull(),
  time: text("time").notNull(),
  status: text("status").notNull().default("pending"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payments = pgTable("payments", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id),
  appointmentId: integer("appointment_id").references(() => appointments.id),
  clientId: integer("client_id").references(() => clients.id),
  professionalId: integer("professional_id").references(() => professionals.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  method: text("method").notNull(),
  date: date("date").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const expenses = pgTable("expenses", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  userId: varchar("user_id").notNull().references(() => users.id),
  description: text("description").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  category: text("category").notNull(),
  date: date("date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Use z.object directly to avoid drizzle-zod omit type conflicts
export const insertClientSchema = z.object({
  userId: z.string(),
  name: z.string().min(1),
  cpf: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  birthday: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  photoUrl: z.string().optional().nullable(),
});

export const insertServiceSchema = z.object({
  userId: z.string(),
  name: z.string().min(1),
  category: z.string().min(1),
  duration: z.number().int().positive(),
  price: z.string(),
});

export const insertProfessionalSchema = z.object({
  userId: z.string(),
  name: z.string().min(1),
  phone: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  commissionPercent: z.string().default("30"),
});

export const insertAppointmentSchema = z.object({
  userId: z.string(),
  clientId: z.number().int(),
  serviceId: z.number().int(),
  professionalId: z.number().int(),
  date: z.string(),
  time: z.string(),
  status: z.string().default("pending"),
  notes: z.string().optional().nullable(),
});

export const insertPaymentSchema = z.object({
  userId: z.string(),
  appointmentId: z.number().int().optional().nullable(),
  clientId: z.number().int().optional().nullable(),
  professionalId: z.number().int().optional().nullable(),
  amount: z.string(),
  method: z.string(),
  date: z.string(),
  description: z.string().optional().nullable(),
});

export const insertExpenseSchema = z.object({
  userId: z.string(),
  description: z.string().min(1),
  amount: z.string(),
  category: z.string().min(1),
  date: z.string(),
});

export type InsertClient = z.infer<typeof insertClientSchema>;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type InsertProfessional = z.infer<typeof insertProfessionalSchema>;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;

export type Client = typeof clients.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Professional = typeof professionals.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type Expense = typeof expenses.$inferSelect;
