/**
 * Database layer - PostgreSQL via Drizzle ORM
 * Compatible con Railway PostgreSQL (gratis)
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq, desc, and, inArray, gte, sql } from "drizzle-orm";
import {
  InsertUser, users,
  contacts, InsertContact, Contact,
  testimonials, InsertTestimonial, Testimonial,
  chatbotFaqs, InsertChatbotFaq, ChatbotFaq,
  appointments, InsertAppointment, Appointment,
  dailyMetrics, InsertDailyMetric, DailyMetric,
  auditLogs, InsertAuditLog, AuditLog,
  gallery, InsertGalleryImage, GalleryImage,
  settings, InsertSetting, Setting,
  contentBlocks, InsertContentBlock, ContentBlock
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

function usesLocalPostgres(databaseUrl: string): boolean {
  try {
    const hostname = new URL(databaseUrl).hostname.toLowerCase();
    return hostname === "127.0.0.1" || hostname === "localhost";
  } catch {
    return false;
  }
}

export function getDb() {
  if (!_db) {
    const client = postgres(ENV.databaseUrl, {
      ssl: usesLocalPostgres(ENV.databaseUrl) ? false : { rejectUnauthorized: false },
    });
    _db = drizzle(client);
  }
  return _db;
}

async function runQuery<T>(fn: (db: ReturnType<typeof drizzle>) => Promise<T>): Promise<T> {
  const db = getDb();
  try {
    return await fn(db);
  } catch (error) {
    console.error("[Database Query Error]:", error);
    throw error;
  }
}

// ==================== MIGRATIONS ====================

export async function runMigrations(): Promise<void> {
  const db = getDb();
  console.log("[Database] Running PostgreSQL migrations...");

  const strict = process.env.NODE_ENV === "production";
  const run = async (sql: string) => {
    try {
      await (db as any).execute(sql);
    } catch (e: any) {
      if (strict) throw e;
      if (!e.message?.includes("already exists")) {
        console.warn("[Migration warn]:", e.message);
      }
    }
  };

  // Enums
  await run(`DO $$ BEGIN CREATE TYPE role AS ENUM ('user','admin','super_admin'); EXCEPTION WHEN duplicate_object THEN null; END $$`);
  await run(`DO $$ BEGIN CREATE TYPE contact_type AS ENUM ('individual','empresa'); EXCEPTION WHEN duplicate_object THEN null; END $$`);
  await run(`DO $$ BEGIN CREATE TYPE contact_status AS ENUM ('nuevo','contactado','en_proceso','cerrado','no_interesado'); EXCEPTION WHEN duplicate_object THEN null; END $$`);
  await run(`DO $$ BEGIN CREATE TYPE appointment_type AS ENUM ('entrevista_nivel','consulta_general','empresa'); EXCEPTION WHEN duplicate_object THEN null; END $$`);
  await run(`DO $$ BEGIN CREATE TYPE appointment_status AS ENUM ('pendiente','confirmada','cancelada','completada'); EXCEPTION WHEN duplicate_object THEN null; END $$`);

  // Tables
  await run(`CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    "openId" TEXT NOT NULL UNIQUE,
    name TEXT,
    email TEXT,
    "loginMethod" TEXT,
    password TEXT,
    role role NOT NULL DEFAULT 'user',
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "lastSignedIn" TIMESTAMP NOT NULL DEFAULT NOW()
  )`);

  await run(`CREATE TABLE IF NOT EXISTS contacts (
    id SERIAL PRIMARY KEY,
    "fullName" TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    age TEXT,
    "currentLevel" TEXT,
    "courseInterest" TEXT,
    message TEXT,
    "contactType" contact_type NOT NULL DEFAULT 'individual',
    "companyName" TEXT,
    "employeeCount" TEXT,
    source TEXT DEFAULT 'website',
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    referrer TEXT,
    status contact_status NOT NULL DEFAULT 'nuevo',
    notes TEXT,
    "emailSent" BOOLEAN NOT NULL DEFAULT false,
    "lastContactedAt" TIMESTAMP,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
  )`);

  await run(`CREATE TABLE IF NOT EXISTS testimonials (
    id SERIAL PRIMARY KEY,
    "authorName" TEXT NOT NULL,
    "authorRole" TEXT,
    content TEXT NOT NULL,
    rating INTEGER DEFAULT 5,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER DEFAULT 0,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
  )`);

  await run(`CREATE TABLE IF NOT EXISTS chatbot_faqs (
    id SERIAL PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    keywords TEXT,
    category TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER DEFAULT 0,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
  )`);

  await run(`CREATE TABLE IF NOT EXISTS appointments (
    id SERIAL PRIMARY KEY,
    "fullName" TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    "appointmentDate" TIMESTAMP NOT NULL,
    "appointmentType" appointment_type NOT NULL DEFAULT 'entrevista_nivel',
    status appointment_status NOT NULL DEFAULT 'pendiente',
    notes TEXT,
    "googleCalendarEventId" TEXT,
    source TEXT,
    "utmSource" TEXT,
    "utmMedium" TEXT,
    "utmCampaign" TEXT,
    referrer TEXT,
    "reminderSent" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
  )`);

  await run(`CREATE TABLE IF NOT EXISTS daily_metrics (
    id SERIAL PRIMARY KEY,
    date TIMESTAMP NOT NULL UNIQUE,
    "pageViews" INTEGER NOT NULL DEFAULT 0,
    "contactSubmissions" INTEGER NOT NULL DEFAULT 0,
    "appointmentBookings" INTEGER NOT NULL DEFAULT 0,
    "chatbotInteractions" INTEGER NOT NULL DEFAULT 0,
    "whatsappClicks" INTEGER NOT NULL DEFAULT 0,
    "phoneClicks" INTEGER NOT NULL DEFAULT 0,
    "emailClicks" INTEGER NOT NULL DEFAULT 0,
    "mapClicks" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
  )`);

  // Migración aditiva para bases existentes: las columnas nuevas son métricas anónimas.
  await run(`ALTER TABLE daily_metrics ADD COLUMN IF NOT EXISTS "phoneClicks" INTEGER NOT NULL DEFAULT 0`);
  await run(`ALTER TABLE daily_metrics ADD COLUMN IF NOT EXISTS "emailClicks" INTEGER NOT NULL DEFAULT 0`);
  await run(`ALTER TABLE daily_metrics ADD COLUMN IF NOT EXISTS "mapClicks" INTEGER NOT NULL DEFAULT 0`);

  await run(`CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    "userId" INTEGER REFERENCES users(id),
    action TEXT NOT NULL,
    "entityType" TEXT,
    "entityId" INTEGER,
    details TEXT,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW()
  )`);

  await run(`CREATE TABLE IF NOT EXISTS gallery (
    id SERIAL PRIMARY KEY,
    url TEXT NOT NULL,
    caption TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
  )`);

  await run(`CREATE TABLE IF NOT EXISTS settings (
    id SERIAL PRIMARY KEY,
    key TEXT NOT NULL UNIQUE,
    value TEXT NOT NULL,
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
  )`);

  await run(`CREATE TABLE IF NOT EXISTS content_blocks (
    id SERIAL PRIMARY KEY,
    key TEXT NOT NULL UNIQUE,
    page TEXT NOT NULL,
    section TEXT NOT NULL,
    label TEXT NOT NULL,
    "defaultValue" TEXT NOT NULL,
    value TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW()
  )`);

  // Índices de performance
  await run(`CREATE INDEX IF NOT EXISTS idx_contacts_status ON contacts(status)`);
  await run(`CREATE INDEX IF NOT EXISTS idx_contacts_contact_type ON contacts("contactType")`);
  await run(`CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON contacts("createdAt" DESC)`);
  await run(`CREATE INDEX IF NOT EXISTS idx_contacts_email_sent ON contacts("emailSent") WHERE "emailSent" IS FALSE`);
  await run(`CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments("appointmentDate")`);
  await run(`CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status)`);
  await run(`CREATE INDEX IF NOT EXISTS idx_testimonials_active ON testimonials("isActive") WHERE "isActive" = true`);
  await run(`CREATE INDEX IF NOT EXISTS idx_testimonials_order ON testimonials("displayOrder")`);
  await run(`CREATE INDEX IF NOT EXISTS idx_gallery_active ON gallery("isActive") WHERE "isActive" = true`);
  await run(`CREATE INDEX IF NOT EXISTS idx_gallery_order ON gallery("displayOrder")`);
  await run(`CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs("userId")`);
  await run(`CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs("createdAt" DESC)`);
  await run(`CREATE INDEX IF NOT EXISTS idx_chatbot_faqs_active ON chatbot_faqs("isActive") WHERE "isActive" = true`);
  await run(`CREATE INDEX IF NOT EXISTS idx_daily_metrics_date ON daily_metrics(date)`);

  console.log("[Database] Migrations completed.");
}

// ==================== USERS ====================

export async function getUserByOpenId(openId: string) {
  return runQuery(async (db) => {
    const results = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
    return results[0] || null;
  });
}

export async function getUserByEmail(email: string) {
  return runQuery(async (db) => {
    const results = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return results[0] || null;
  });
}

export async function createUser(user: InsertUser) {
  return runQuery(async (db) => {
    const results = await db.insert(users).values(user).returning();
    return results[0];
  });
}

export async function updateUser(id: number, user: Partial<InsertUser>) {
  return runQuery(async (db) => {
    const results = await db.update(users).set({ ...user, updatedAt: new Date() }).where(eq(users.id, id)).returning();
    return results[0];
  });
}

export async function getAllUsers() {
  return runQuery(async (db) => {
    return db.select().from(users).orderBy(desc(users.createdAt));
  });
}

export async function deleteUser(id: number) {
  return runQuery(async (db) => {
    await db.delete(users).where(eq(users.id, id));
  });
}

// ==================== CONTACTS ====================

export async function createContact(contact: InsertContact) {
  return runQuery(async (db) => {
    const results = await db.insert(contacts).values(contact).returning();
    return results[0];
  });
}

export async function getAllContacts(
  filters?: {
    status?: Contact["status"];
    contactType?: Contact["contactType"];
    search?: string;
  },
  pagination?: { page: number; limit: number }
) {
  return runQuery(async (db) => {
    const conditions = [];
    if (filters?.status) conditions.push(eq(contacts.status, filters.status));
    if (filters?.contactType) conditions.push(eq(contacts.contactType, filters.contactType));
    if (filters?.search?.trim()) {
      const searchTerm = `%${filters.search.trim().toLowerCase()}%`;
      conditions.push(sql`LOWER(${contacts.fullName}) LIKE ${searchTerm} OR LOWER(${contacts.email}) LIKE ${searchTerm}`);
    }

    let query = db.select().from(contacts);
    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as typeof query;
    }
    query = query.orderBy(desc(contacts.createdAt)) as typeof query;

    if (pagination) {
      const limit = Math.min(Math.max(Math.trunc(pagination.limit), 1), 100);
      const offset = Math.max((Math.trunc(pagination.page) - 1) * limit, 0);
      query = query.limit(limit).offset(offset) as typeof query;
    }

    return query;
  });
}

export async function getContactsCount(filters?: {
  status?: Contact["status"];
  contactType?: Contact["contactType"];
  search?: string;
}) {
  return runQuery(async (db) => {
    let conditions: any[] = [];
    
    if (filters?.status) conditions.push(eq(contacts.status, filters.status));
    if (filters?.contactType) conditions.push(eq(contacts.contactType, filters.contactType));
    
    const result = await db.select({ count: sql<number>`count(*)` })
      .from(contacts)
      .where(conditions.length > 0 ? and(...conditions) : undefined);
    return result[0]?.count ?? 0;
  });
}


export async function getContactStats() {
  return runQuery(async (db) => {
    const results = await db.select({
      status: contacts.status,
      count: sql<number>`count(*)::int`,
    }).from(contacts).groupBy(contacts.status);

    const stats = {
      total: 0,
      nuevo: 0,
      contactado: 0,
      en_proceso: 0,
      cerrado: 0,
      no_interesado: 0,
    };

    for (const row of results) {
      const count = Number(row.count);
      stats.total += count;
      if (row.status && row.status in stats) {
        stats[row.status as keyof typeof stats] += count;
      }
    }

    return stats;
  });
}
export async function updateContactStatus(id: number, status: Contact["status"], notes?: string) {
  return runQuery(async (db) => {
    const results = await db.update(contacts)
      .set({ status, notes, updatedAt: new Date() })
      .where(eq(contacts.id, id))
      .returning();
    return results[0];
  });
}

export async function markContactEmailSent(id: number) {
  return runQuery(async (db) => {
    await db.update(contacts)
      .set({ emailSent: true, lastContactedAt: new Date() })
      .where(eq(contacts.id, id));
  });
}

export async function getContactById(id: number) {
  return runQuery(async (db) => {
    const results = await db.select().from(contacts).where(eq(contacts.id, id)).limit(1);
    return results[0] || null;
  });
}

export async function updateContact(id: number, data: Partial<InsertContact>) {
  return runQuery(async (db) => {
    const results = await db.update(contacts).set({ ...data, updatedAt: new Date() }).where(eq(contacts.id, id)).returning();
    return results[0];
  });
}

export async function getContact(id: number) {
  return getContactById(id);
}

export async function deleteContact(id: number) {
  return runQuery(async (db) => {
    await db.delete(contacts).where(eq(contacts.id, id));
  });
}

// ==================== TESTIMONIALS ====================

export async function getAllTestimonials(onlyActive = true) {
  return runQuery(async (db) => {
    let query = db.select().from(testimonials);
    if (onlyActive) {
      return query.where(eq(testimonials.isActive, true)).orderBy(testimonials.displayOrder);
    }
    return query.orderBy(desc(testimonials.createdAt));
  });
}

export async function createTestimonial(testimonial: InsertTestimonial) {
  return runQuery(async (db) => {
    const results = await db.insert(testimonials).values(testimonial).returning();
    return results[0];
  });
}

export async function updateTestimonial(id: number, testimonial: Partial<InsertTestimonial>) {
  return runQuery(async (db) => {
    const results = await db.update(testimonials)
      .set({ ...testimonial, updatedAt: new Date() })
      .where(eq(testimonials.id, id))
      .returning();
    return results[0];
  });
}

export async function deleteTestimonial(id: number) {
  return runQuery(async (db) => {
    await db.delete(testimonials).where(eq(testimonials.id, id));
  });
}

export async function getActiveTestimonials() {
  return getAllTestimonials(true);
}

// ==================== CHATBOT FAQS ====================

export async function getAllChatbotFaqs(onlyActive = true) {
  return runQuery(async (db) => {
    let query = db.select().from(chatbotFaqs);
    if (onlyActive) {
      return query.where(eq(chatbotFaqs.isActive, true)).orderBy(chatbotFaqs.displayOrder);
    }
    return query.orderBy(desc(chatbotFaqs.createdAt));
  });
}

export async function createChatbotFaq(faq: InsertChatbotFaq) {
  return runQuery(async (db) => {
    const results = await db.insert(chatbotFaqs).values(faq).returning();
    return results[0];
  });
}

export async function updateChatbotFaq(id: number, faq: Partial<InsertChatbotFaq>) {
  return runQuery(async (db) => {
    const results = await db.update(chatbotFaqs)
      .set({ ...faq, updatedAt: new Date() })
      .where(eq(chatbotFaqs.id, id))
      .returning();
    return results[0];
  });
}

export async function deleteChatbotFaq(id: number) {
  return runQuery(async (db) => {
    await db.delete(chatbotFaqs).where(eq(chatbotFaqs.id, id));
  });
}

export async function getActiveFaqs() {
  return getAllChatbotFaqs(true);
}

export async function getAllFaqs() {
  return getAllChatbotFaqs(false);
}

export async function createFaq(faq: InsertChatbotFaq) {
  return createChatbotFaq(faq);
}

export async function updateFaq(id: number, faq: Partial<InsertChatbotFaq>) {
  return updateChatbotFaq(id, faq);
}

export async function deleteFaq(id: number) {
  return deleteChatbotFaq(id);
}

// ==================== APPOINTMENTS ====================

export async function createAppointment(appointment: InsertAppointment) {
  return runQuery(async (db) => {
    const results = await db.insert(appointments).values(appointment).returning();
    return results[0];
  });
}

export async function getAllAppointments() {
  return runQuery(async (db) => {
    return db.select().from(appointments).orderBy(desc(appointments.appointmentDate));
  });
}

export async function updateAppointmentStatus(id: number, status: Appointment["status"]) {
  return runQuery(async (db) => {
    const results = await db.update(appointments)
      .set({ status, updatedAt: new Date() })
      .where(eq(appointments.id, id))
      .returning();
    return results[0];
  });
}

export async function getPendingReminders() {
  return runQuery(async (db) => {
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    
    return db.select().from(appointments).where(
      and(
        eq(appointments.status, "confirmada"),
        eq(appointments.reminderSent, false),
        // @ts-ignore -- drizzle sql comparison
        sql`${appointments.appointmentDate} <= ${tomorrow} AND ${appointments.appointmentDate} >= ${now}`
      )
    );
  });
}

export async function markReminderSent(id: number) {
  return runQuery(async (db) => {
    await db.update(appointments).set({ reminderSent: true }).where(eq(appointments.id, id));
  });
}

export async function getAppointmentById(id: number) {
  return runQuery(async (db) => {
    const results = await db.select().from(appointments).where(eq(appointments.id, id)).limit(1);
    return results[0] || null;
  });
}

export async function updateAppointment(id: number, data: Partial<InsertAppointment>) {
  return runQuery(async (db) => {
    const results = await db.update(appointments).set({ ...data, updatedAt: new Date() }).where(eq(appointments.id, id)).returning();
    return results[0];
  });
}

export async function deleteAppointment(id: number) {
  return runQuery(async (db) => {
    await db.delete(appointments).where(eq(appointments.id, id));
  });
}

export async function checkAppointmentAvailability(date: Date) {
  return runQuery(async (db) => {
    // Implementación básica: una cita por hora
    const results = await db.select().from(appointments).where(eq(appointments.appointmentDate, date)).limit(1);
    return results.length === 0;
  });
}

// ==================== METRICS ====================

export async function trackMetric(type: keyof Omit<DailyMetric, "id" | "date" | "updatedAt">) {
  return runQuery(async (db) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existing = await db.select().from(dailyMetrics).where(eq(dailyMetrics.date, today)).limit(1);

    if (existing.length > 0) {
      await db.update(dailyMetrics)
        .set({ [type]: existing[0][type] + 1, updatedAt: new Date() })
        .where(eq(dailyMetrics.id, existing[0].id));
    } else {
      await db.insert(dailyMetrics).values({
        date: today,
        [type]: 1,
      });
    }
  });
}

export async function getMetrics(days = 30) {
  return runQuery(async (db) => {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);
    
    return db.select().from(dailyMetrics)
      .where(gte(dailyMetrics.date, startDate))
      .orderBy(desc(dailyMetrics.date));
  });
}

export async function getRecentMetrics(days = 30) {
  return getMetrics(days);
}

// ==================== AUDIT LOGS ====================

export async function createAuditLog(log: InsertAuditLog) {
  return runQuery(async (db) => {
    await db.insert(auditLogs).values(log);
  });
}

export async function getAuditLogs(limit = 100) {
  return runQuery(async (db) => {
    return db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(limit);
  });
}

// ==================== GALLERY ====================

export async function getAllGalleryImages(onlyActive = true) {
  return runQuery(async (db) => {
    let query = db.select().from(gallery);
    if (onlyActive) {
      return query.where(eq(gallery.isActive, true)).orderBy(gallery.displayOrder);
    }
    return query.orderBy(desc(gallery.createdAt));
  });
}

export async function createGalleryImage(image: InsertGalleryImage) {
  return runQuery(async (db) => {
    const results = await db.insert(gallery).values(image).returning();
    return results[0];
  });
}

export async function updateGalleryImage(id: number, image: Partial<InsertGalleryImage>) {
  return runQuery(async (db) => {
    const results = await db.update(gallery)
      .set({ ...image, updatedAt: new Date() })
      .where(eq(gallery.id, id))
      .returning();
    return results[0];
  });
}

export async function deleteGalleryImage(id: number) {
  return runQuery(async (db) => {
    await db.delete(gallery).where(eq(gallery.id, id));
  });
}

export async function getActiveGalleryImages() {
  return getAllGalleryImages(true);
}

// ==================== SETTINGS ====================

const DEFAULT_SETTINGS: Record<string, string> = {
  feature_chatbot: "true",
  feature_inscriptions: "true",
  site_phone: "15 3070-7350",
  site_email: "swindoncollege2@gmail.com",
  site_address: "Carapachay, Buenos Aires, Argentina",
  site_hours: "Lunes a Viernes: 9:00 - 21:00 | Sábados: 9:00 - 13:00",
  site_latitude: "-34.5247",
  site_longitude: "-58.5256",
  google_admin_email: "",
  admin_email: "",
};

export async function getSetting(key: string) {
  try {
    return await runQuery(async (db) => {
      const results = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
      return results[0]?.value ?? DEFAULT_SETTINGS[key] ?? null;
    });
  } catch (error) {
    console.warn(`[Settings] Using fallback for ${key}:`, error instanceof Error ? error.message : "database unavailable");
    return DEFAULT_SETTINGS[key] ?? null;
  }
}

export async function getAllSettings() {
  try {
    return await runQuery(async (db) => {
      const persisted = await db.select().from(settings);
      const values = new Map(persisted.map(setting => [setting.key, setting.value]));
      return Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({
        id: 0,
        key,
        value: values.get(key) ?? value,
        updatedAt: new Date(),
      }));
    });
  } catch (error) {
    console.warn("[Settings] Using fallback settings:", error instanceof Error ? error.message : "database unavailable");
    return Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({ id: 0, key, value, updatedAt: new Date() }));
  }
}

export async function updateSetting(key: string, value: string) {
  return runQuery(async (db) => {
    const existing = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
    if (existing.length > 0) {
      await db.update(settings).set({ value, updatedAt: new Date() }).where(eq(settings.key, key));
    } else {
      await db.insert(settings).values({ key, value });
    }
  });
}

export async function setSetting(key: string, value: string) {
  return updateSetting(key, value);
}

export async function setSettingsBulk(updates: { key: string; value: string }[]) {
  return runQuery(async (db) => {
    for (const update of updates) {
      const existing = await db.select().from(settings).where(eq(settings.key, update.key)).limit(1);
      if (existing.length > 0) {
        await db.update(settings).set({ value: update.value, updatedAt: new Date() }).where(eq(settings.key, update.key));
      } else {
        await db.insert(settings).values({ key: update.key, value: update.value });
      }
    }
  });
}


// ==================== CONTENT BLOCKS ====================

export async function getContentBlocksByPage(page: string) {
  return runQuery(async (db) => {
    return db.select().from(contentBlocks).where(eq(contentBlocks.page, page));
  });
}

export async function getAllContentBlocks() {
  return runQuery(async (db) => {
    return db.select().from(contentBlocks).orderBy(contentBlocks.page, contentBlocks.section);
  });
}

export async function updateContentBlock(key: string, value: string) {
  return runQuery(async (db) => {
    const existing = await db.select().from(contentBlocks).where(eq(contentBlocks.key, key)).limit(1);
    if (existing.length > 0) {
      await db.update(contentBlocks)
        .set({ value, updatedAt: new Date() })
        .where(eq(contentBlocks.key, key));
    } else {
      // Si no existe, lo insertamos con valores por defecto mínimos
      // Nota: En un escenario real, 'page', 'section' y 'label' deberían venir del frontend o una config
      await db.insert(contentBlocks).values({
        key,
        value,
        page: 'general',
        section: 'custom',
        label: key,
        defaultValue: value
      });
    }
  });
}

export async function bulkUpdateContentBlocks(updates: { key: string, value: string }[]) {
  return runQuery(async (db) => {
    for (const update of updates) {
      const existing = await db.select().from(contentBlocks).where(eq(contentBlocks.key, update.key)).limit(1);
      if (existing.length > 0) {
        await db.update(contentBlocks)
          .set({ value: update.value, updatedAt: new Date() })
          .where(eq(contentBlocks.key, update.key));
      } else {
        await db.insert(contentBlocks).values({
          key: update.key,
          value: update.value,
          page: 'general',
          section: 'custom',
          label: update.key,
          defaultValue: update.value
        });
      }
    }
  });
}

export async function getContentBlockByKey(key: string) {
  return runQuery(async (db) => {
    const results = await db.select().from(contentBlocks).where(eq(contentBlocks.key, key)).limit(1);
    return results[0] || null;
  });
}

export async function resetContentBlock(key: string) {
  return runQuery(async (db) => {
    const block = await getContentBlockByKey(key);
    if (block) {
      await db.update(contentBlocks)
        .set({ value: block.defaultValue, updatedAt: new Date() })
        .where(eq(contentBlocks.key, key));
    }
  });
}
