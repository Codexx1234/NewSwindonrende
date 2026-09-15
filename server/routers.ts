import { COOKIE_NAME, SPAM_DETECTED_ERR_MSG } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { ENV } from "./_core/env";
import { invokeLLM } from "./_core/llm";
import { sendContactConfirmation, sendAdminNotification } from "./_core/email";
import { getSessionCookie, sdk } from "./_core/sdk";
import { SESSION_EXPIRATION_MS } from "@shared/const";
import {
  getLoginLockoutRemainingMs,
  recordFailedLogin,
  resetLoginFailures,
} from "./_core/rateLimit";
import type { Request } from "express";
import { logger } from "./_core/logger";
import { listContactsPage } from "./services/contact.service";

type AuditEvent = Parameters<typeof db.createAuditLog>[0];

type AuditRequestContext = {
  req: Request;
  user: { id: number };
};

function requestIp(req: Request) {
  return String(req.ip || req.socket?.remoteAddress || "unknown").slice(0, 128);
}

async function writeAuditLog(
  req: Request,
  event: Omit<AuditEvent, "ipAddress">
) {
  await db.createAuditLog({ ...event, ipAddress: requestIp(req) });
}

async function writeAuditLogSafely(
  req: Request,
  event: Omit<AuditEvent, "ipAddress">
) {
  try {
    await writeAuditLog(req, event);
  } catch (error) {
    logger.warn(
      { err: error, action: event.action },
      "Unable to persist audit event"
    );
  }
}

async function writeAdminAudit(
  ctx: AuditRequestContext,
  action: string,
  entityType: string,
  entityId?: number,
  details?: Record<string, unknown>
) {
  await writeAuditLog(ctx.req, {
    userId: ctx.user.id,
    action,
    entityType,
    entityId,
    details: details ? JSON.stringify(details) : undefined,
  });
}

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin" && ctx.user.role !== "super_admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Acceso denegado. Solo administradores.",
    });
  }
  return next({ ctx });
});

const superAdminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "super_admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message:
        "Acceso denegado. Solo el superadministrador puede editar páginas.",
    });
  }
  return next({ ctx });
});

const PUBLIC_SETTING_KEYS = [
  "feature_chatbot",
  "site_phone",
  "site_email",
  "site_address",
  "site_hours",
  "site_latitude",
  "site_longitude",
] as const;
const publicSettingKeys = new Set<string>(PUBLIC_SETTING_KEYS);
const publicSettingKeySchema = z.enum(PUBLIC_SETTING_KEYS);
const coordinateSettingRanges = {
  site_latitude: { min: -90, max: 90, label: "latitud" },
  site_longitude: { min: -180, max: 180, label: "longitud" },
} as const;

const contactListQuerySchema = z.object({
  status: z
    .enum(["nuevo", "contactado", "en_proceso", "cerrado", "no_interesado"])
    .optional(),
  contactType: z.enum(["individual", "empresa"]).optional(),
  search: z.string().trim().max(100).optional(),
  page: z.number().int().min(1).max(10_000).default(1),
  pageSize: z.number().int().min(1).max(100).default(25),
  sortBy: z.enum(["createdAt", "fullName", "status"]).default("createdAt"),
  sortDirection: z.enum(["asc", "desc"]).default("desc"),
});

const contactPrioritySchema = z.enum(["low", "normal", "high", "urgent"]);

function redactConfigured(value: string) {
  return Boolean(value && value.trim());
}

function normalizeSettingValue(key: string, value: string) {
  const normalized = value.trim();
  const range =
    coordinateSettingRanges[key as keyof typeof coordinateSettingRanges];
  if (!range || normalized === "") return normalized;

  const numericValue = Number(normalized);
  if (
    !Number.isFinite(numericValue) ||
    numericValue < range.min ||
    numericValue > range.max
  ) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `La ${range.label} debe ser un número entre ${range.min} y ${range.max}.`,
    });
  }

  return String(numericValue);
}

function normalizeSettingUpdates(
  updates: Array<{ key: string; value: string }>
) {
  return updates.map(({ key, value }) => ({
    key,
    value: normalizeSettingValue(key, value),
  }));
}

/**
 * Definición principal del router de tRPC.
 * Organizado por módulos funcionales para facilitar la extensibilidad y legibilidad por IA.
 */
export const appRouter = router({
  // Rutas básicas de salud y estado del sistema
  system: systemRouter,

  ops: router({
    configStatus: adminProcedure.query(() => ({
      resend: {
        configured:
          redactConfigured(ENV.resendApiKey) && redactConfigured(ENV.emailFrom),
        hasApiKey: redactConfigured(ENV.resendApiKey),
        hasFrom: redactConfigured(ENV.emailFrom),
      },
      googleOAuth: {
        configured:
          redactConfigured(ENV.googleClientId) &&
          redactConfigured(ENV.googleClientSecret) &&
          (redactConfigured(ENV.googleRedirectUri) || !ENV.isProduction) &&
          ENV.googleAllowedEmails.length > 0,
        hasClientId: redactConfigured(ENV.googleClientId),
        hasClientSecret: redactConfigured(ENV.googleClientSecret),
        hasRedirectUri: redactConfigured(ENV.googleRedirectUri),
        allowedEmailCount: ENV.googleAllowedEmails.length,
      },
      uploads: {
        cloudinaryConfigured:
          redactConfigured(ENV.cloudinaryCloudName) &&
          redactConfigured(ENV.cloudinaryUploadPreset),
        fallback: "local",
      },
    })),
  }),

  // ==================== AUTH ROUTES ====================
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    googleEnabled: publicProcedure.query(() =>
      Boolean(
        ENV.googleClientId &&
        ENV.googleClientSecret &&
        (ENV.googleRedirectUri || !ENV.isProduction) &&
        ENV.googleAllowedEmails.length > 0
      )
    ),
    login: publicProcedure
      .input(
        z.object({
          email: z.string().trim().toLowerCase().email(),
          password: z.string().min(1).max(128),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const clientIp =
          ctx.req.ip || ctx.req.socket.remoteAddress || "unknown";
        const lockoutRemainingMs = getLoginLockoutRemainingMs(
          input.email,
          clientIp
        );
        if (lockoutRemainingMs > 0) {
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message:
              "Demasiados intentos fallidos. Por favor, intentá de nuevo en 15 minutos.",
          });
        }

        const user = await db.getUserByEmail(input.email);
        if (
          !user ||
          !user.password ||
          (user.role !== "admin" && user.role !== "super_admin")
        ) {
          recordFailedLogin(input.email, clientIp);
          void writeAuditLogSafely(ctx.req, {
            action: "auth.local_login_failed",
            entityType: "auth",
            details: JSON.stringify({ reason: "invalid_credentials" }),
          });
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Credenciales inválidas",
          });
        }

        const { verifyPassword } = await import("./passwordUtils");
        const isValid = verifyPassword(input.password, user.password);
        if (!isValid) {
          recordFailedLogin(input.email, clientIp);
          void writeAuditLogSafely(ctx.req, {
            action: "auth.local_login_failed",
            entityType: "auth",
            details: JSON.stringify({ reason: "invalid_password" }),
          });
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Credenciales inválidas",
          });
        }

        resetLoginFailures(input.email, clientIp);

        const refreshedUser =
          (await db.updateUser(user.id, {
            lastSignedIn: new Date(),
            loginMethod: "local",
          })) ?? user;
        const sessionToken = await sdk.createSessionToken(
          refreshedUser.openId,
          {
            expiresInMs: SESSION_EXPIRATION_MS,
            name: refreshedUser.name || refreshedUser.email || "Admin",
          }
        );

        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, {
          ...cookieOptions,
          maxAge: SESSION_EXPIRATION_MS,
        });
        await writeAuditLogSafely(ctx.req, {
          userId: refreshedUser.id,
          action: "auth.local_login",
          entityType: "auth",
          entityId: refreshedUser.id,
          details: JSON.stringify({ method: "local" }),
        });

        return {
          success: true,
          user: {
            id: refreshedUser.id,
            name: refreshedUser.name,
            email: refreshedUser.email,
            role: refreshedUser.role,
          },
        };
      }),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      await sdk.revokeSessionToken(getSessionCookie(ctx.req));
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      void writeAuditLogSafely(ctx.req, {
        userId: ctx.user?.id,
        action: "auth.logout",
        entityType: "auth",
        entityId: ctx.user?.id,
      });
      return { success: true } as const;
    }),
    // Superadmin only: User management
    listUsers: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user.role !== "super_admin" && ctx.user.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Solo el superadmin puede ver usuarios.",
          });
        }
        return next({ ctx });
      })
      .query(async () => {
        const users = await db.getAllUsers();
        return users.map(user => ({
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          loginMethod: user.loginMethod,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          lastSignedIn: user.lastSignedIn,
        }));
      }),
    createUser: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user.role !== "super_admin" && ctx.user.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Solo el superadmin puede crear usuarios.",
          });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          email: z.string().email(),
          name: z.string(),
          password: z.string().min(6),
          role: z.enum(["admin", "super_admin"]).default("admin"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Solo super_admin puede crear otros super_admin
        if (input.role === "super_admin" && ctx.user.role !== "super_admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Solo el superadmin puede crear otros superadmins.",
          });
        }

        const existing = await db.getUserByEmail(input.email);
        if (existing) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "El email ya está registrado.",
          });
        }

        const { hashPassword } = await import("./passwordUtils");
        const hashedPassword = hashPassword(input.password);

        const createdUser = await db.createUser({
          openId: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          email: input.email,
          name: input.name,
          password: hashedPassword,
          role: input.role,
          loginMethod: "local",
        });
        await writeAdminAudit(ctx, "user.create", "user", createdUser.id, {
          role: input.role,
          loginMethod: "local",
        });

        return { success: true };
      }),
    deleteUser: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user.role !== "super_admin" && ctx.user.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Solo el superadmin puede eliminar usuarios.",
          });
        }
        return next({ ctx });
      })
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const targetUser = await db
          .getAllUsers()
          .then(users => users.find(u => u.id === input.id));
        if (!targetUser) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Usuario no encontrado.",
          });
        }
        // No se puede eliminar a uno mismo
        if (input.id === ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "No podés eliminar tu propio usuario.",
          });
        }
        // Solo super_admin puede eliminar a otros super_admin
        if (
          targetUser.role === "super_admin" &&
          ctx.user.role !== "super_admin"
        ) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Solo el superadmin puede eliminar otros superadmins.",
          });
        }

        await writeAdminAudit(ctx, "user.delete", "user", input.id, {
          role: targetUser.role,
        });
        await db.deleteUser(input.id);
        return { success: true };
      }),
  }),

  // ==================== CONTACT ROUTES ====================
  contacts: router({
    stats: adminProcedure.query(async () => {
      return await db.getContactStats();
    }),
    // Public: Submit contact form
    submit: publicProcedure
      .input(
        z.object({
          fullName: z
            .string()
            .min(2, "El nombre debe tener al menos 2 caracteres")
            .max(100),
          email: z.string().email("Email inválido"),
          phone: z.string().max(20).optional(),
          age: z.string().max(50).optional(),
          currentLevel: z.string().max(100).optional(),
          courseInterest: z.string().max(255).optional(),
          message: z.string().max(1000).optional(),
          contactType: z.enum(["individual", "empresa"]).default("individual"),
          companyName: z.string().max(255).optional(),
          employeeCount: z.string().max(50).optional(),
          honeypot: z.string().optional(),
          source: z.string().optional(),
          utmSource: z.string().optional(),
          utmMedium: z.string().optional(),
          utmCampaign: z.string().optional(),
          referrer: z.string().optional(),
          priority: contactPrioritySchema.optional(),
          tags: z.string().max(300).optional(),
          nextFollowUpAt: z.date().optional(),
        })
      )
      .mutation(async ({ input }) => {
        if (input.honeypot) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: SPAM_DETECTED_ERR_MSG,
          });
        }
        const { honeypot: _honeypot, ...cleanInput } = input;

        const contact = await db.createContact({
          ...cleanInput,
          emailSent: false,
        });

        if (contact) {
          const isEmpresa = input.contactType === "empresa";

          // Determinar el email del administrador para la alerta y para las respuestas.
          let adminEmail = await db.getSetting("admin_email");
          if (!adminEmail)
            adminEmail = await db.getSetting("google_admin_email");
          if (!adminEmail) adminEmail = await db.getSetting("site_email");
          if (!adminEmail) adminEmail = ENV.adminEmail;
          if (!adminEmail) {
            const users = await db.getAllUsers();
            const superAdmin =
              users.find(u => u.role === "super_admin") ||
              users.find(u => u.role === "admin");
            if (superAdmin?.email) adminEmail = superAdmin.email;
          }

          const toEmail =
            adminEmail ||
            ENV.initialAdminEmail ||
            ENV.adminEmail ||
            "gabinicogomez@gmail.com";

          // Confirmación al usuario: responder vuelve a la academia.
          const confirmationResult = await sendContactConfirmation(
            input.email,
            input.fullName,
            toEmail,
            `contact-confirmation-${contact.id}`
          );

          const adminNotificationResult = await sendAdminNotification(toEmail, {
            id: contact.id,
            fullName: input.fullName,
            email: input.email,
            phone: input.phone,
            contactType: isEmpresa ? "empresa" : "individual",
            contactTypeLabel: isEmpresa
              ? "Consulta empresarial"
              : "Consulta individual",
            companyName: input.companyName,
            employeeCount: input.employeeCount,
            age: input.age,
            currentLevel: input.currentLevel,
            courseInterest: input.courseInterest,
            message: input.message,
            source: input.source || "Sitio web",
            idempotencyKey: `contact-admin-${contact.id}`,
          });

          const emailSent = Boolean(
            confirmationResult && adminNotificationResult
          );
          await db.updateContact(contact.id, { emailSent });
          await db.trackMetric("contactSubmissions");

          return {
            success: true,
            emailSent,
            message: emailSent
              ? "Recibimos tu consulta y te enviamos una confirmación por email. Te responderemos a la brevedad."
              : "Recibimos tu consulta correctamente. Te responderemos a la brevedad por email o WhatsApp.",
            contact,
          };
        }

        return {
          success: true,
          emailSent: false,
          message:
            "Recibimos tu consulta correctamente. Te responderemos a la brevedad por email o WhatsApp.",
          contact,
        };
      }),

    list: adminProcedure
      .input(
        z
          .object({
            status: z
              .enum([
                "nuevo",
                "contactado",
                "en_proceso",
                "cerrado",
                "no_interesado",
              ])
              .optional(),
            contactType: z.enum(["individual", "empresa"]).optional(),
            search: z.string().optional(),
          })
          .optional()
      )
      .query(async ({ input }) => {
        return await db.getAllContacts(input);
      }),

    listPage: adminProcedure
      .input(contactListQuerySchema)
      .query(async ({ input }) => listContactsPage(input)),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getContactById(input.id);
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          fullName: z.string().min(2).optional(),
          email: z.string().email().optional(),
          phone: z.string().optional(),
          age: z.string().optional(),
          currentLevel: z.string().optional(),
          courseInterest: z.string().optional(),
          message: z.string().optional(),
          companyName: z.string().optional(),
          employeeCount: z.string().optional(),
          priority: contactPrioritySchema.optional(),
          tags: z.string().max(300).optional(),
          nextFollowUpAt: z.date().nullable().optional(),
          status: z
            .enum([
              "nuevo",
              "contactado",
              "en_proceso",
              "cerrado",
              "no_interesado",
            ])
            .optional(),
          notes: z.string().optional(),
          lastContactedAt: z.date().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        if (
          (data.status === "contactado" || data.status === "en_proceso") &&
          !data.lastContactedAt
        ) {
          data.lastContactedAt = new Date();
        }
        await db.updateContact(id, data);

        await db.createAuditLog({
          userId: ctx.user.id,
          action: "UPDATE_CONTACT",
          entityType: "contact",
          entityId: id,
          details: JSON.stringify({ fields: Object.keys(data) }),
          ipAddress: ctx.req.ip,
        });

        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await db.deleteContact(input.id);

        await db.createAuditLog({
          userId: ctx.user.id,
          action: "DELETE_CONTACT",
          entityType: "contact",
          entityId: input.id,
          ipAddress: ctx.req.ip,
        });

        return { success: true };
      }),
  }),

  // ==================== TESTIMONIAL ROUTES ====================
  testimonials: router({
    list: publicProcedure.query(async () => {
      return await db.getActiveTestimonials();
    }),

    listAll: adminProcedure.query(async () => {
      return await db.getAllTestimonials(false);
    }),

    create: adminProcedure
      .input(
        z.object({
          authorName: z
            .string()
            .min(2, "El nombre debe tener al menos 2 caracteres"),
          authorRole: z.string().optional(),
          content: z
            .string()
            .min(5, "El testimonio debe tener al menos 5 caracteres"),
          rating: z.number().min(1).max(5).optional(),
          isActive: z.boolean().optional(),
          displayOrder: z.number().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const created = await db.createTestimonial(input);
        await writeAdminAudit(
          ctx,
          "testimonial.create",
          "testimonial",
          created.id,
          { fields: Object.keys(input) }
        );
        return created;
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          authorName: z
            .string()
            .min(2, "El nombre debe tener al menos 2 caracteres")
            .optional(),
          authorRole: z.string().optional(),
          content: z
            .string()
            .min(5, "El testimonio debe tener al menos 5 caracteres")
            .optional(),
          rating: z.number().min(1).max(5).optional(),
          isActive: z.boolean().optional(),
          displayOrder: z.number().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        await db.updateTestimonial(id, data);
        await writeAdminAudit(ctx, "testimonial.update", "testimonial", id, {
          fields: Object.keys(data),
        });
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await writeAdminAudit(
          ctx,
          "testimonial.delete",
          "testimonial",
          input.id
        );
        await db.deleteTestimonial(input.id);
        return { success: true };
      }),
  }),

  // ==================== GALLERY ROUTES ====================
  gallery: router({
    list: publicProcedure.query(async () => {
      return await db.getActiveGalleryImages();
    }),

    listAll: adminProcedure.query(async () => {
      return await db.getAllGalleryImages(false);
    }),

    create: adminProcedure
      .input(
        z.object({
          url: z.string().min(1, "La URL de la imagen es obligatoria"),
          caption: z.string().optional(),
          displayOrder: z.number().default(0),
          isActive: z.boolean().default(true),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const created = await db.createGalleryImage(input);
        await writeAdminAudit(ctx, "gallery.create", "gallery", created.id, {
          fields: Object.keys(input),
        });
        return created;
      }),

    update: adminProcedure
      .input(
        z.object({
          id: z.number(),
          url: z.string().min(1).optional(),
          caption: z.string().optional(),
          displayOrder: z.number().optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        await db.updateGalleryImage(id, data);
        await writeAdminAudit(ctx, "gallery.update", "gallery", id, {
          fields: Object.keys(data),
        });
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await writeAdminAudit(ctx, "gallery.delete", "gallery", input.id);
        await db.deleteGalleryImage(input.id);
        return { success: true };
      }),
  }),

  // ==================== SETTINGS ROUTES ====================
  settings: router({
    get: publicProcedure
      .input(z.object({ key: publicSettingKeySchema }))
      .query(async ({ input }) => {
        return await db.getSetting(input.key);
      }),

    getAll: publicProcedure.query(async () => {
      const settings = await db.getAllSettings();
      const result: Record<string, string> = {};
      for (const s of settings) {
        if (publicSettingKeys.has(s.key)) result[s.key] = s.value;
      }
      return result;
    }),

    getAllAdmin: adminProcedure.query(async () => {
      const settings = await db.getAllSettings();
      const result: Record<string, string> = {};
      for (const s of settings) result[s.key] = s.value;
      return result;
    }),

    set: adminProcedure
      .input(
        z.object({ key: z.string().trim().min(1), value: z.string().max(500) })
      )
      .mutation(async ({ input, ctx }) => {
        await db.setSetting(
          input.key,
          normalizeSettingValue(input.key, input.value)
        );
        await writeAdminAudit(ctx, "settings.set", "setting", undefined, {
          keys: [input.key],
        });
        return { success: true };
      }),

    setBulk: adminProcedure
      .input(
        z
          .array(
            z.object({
              key: z.string().trim().min(1),
              value: z.string().max(500),
            })
          )
          .min(1)
      )
      .mutation(async ({ input, ctx }) => {
        await db.setSettingsBulk(normalizeSettingUpdates(input));
        await writeAdminAudit(ctx, "settings.set_bulk", "setting", undefined, {
          keys: input.map(({ key }) => key),
        });
        return { success: true };
      }),

    runMaintenance: adminProcedure
      .input(z.object({ mode: z.enum(["rules", "ai"]).default("rules") }))
      .mutation(async ({ input }) => {
        const { execFile } = await import("node:child_process");
        const { promisify } = await import("node:util");
        const execFileAsync = promisify(execFile);
        const scriptPath =
          input.mode === "ai"
            ? "scripts/ai-fixer.py"
            : "scripts/manus-fixer.py";

        try {
          const { stdout, stderr } = await execFileAsync(
            "python3",
            [scriptPath, "."],
            {
              timeout: 120_000,
              maxBuffer: 1_000_000,
            }
          );
          return {
            success: true,
            output: stdout,
            errors: stderr,
          };
        } catch (error) {
          logger.error(
            { err: error, mode: input.mode },
            "Maintenance execution failed"
          );
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "No se pudo ejecutar el mantenimiento.",
          });
        }
      }),
  }),

  // ==================== METRICS ROUTES ====================
  metrics: router({
    getRecent: adminProcedure
      .input(z.object({ days: z.number().int().min(1).max(90).default(7) }))
      .query(async ({ input }) => {
        return await db.getRecentMetrics(input.days);
      }),
    getPerformanceSummary: adminProcedure
      .input(z.object({ days: z.number().int().min(1).max(90).default(30) }))
      .query(async ({ input }) => {
        return await db.getPerformanceVitalSummary(input.days);
      }),
    getPerformanceTrend: adminProcedure
      .input(z.object({ days: z.number().int().min(1).max(90).default(30) }))
      .query(async ({ input }) => {
        return await db.getPerformanceVitalTrend(input.days);
      }),
    trackPageView: publicProcedure.mutation(async () => {
      await db.trackMetric("pageViews");
      return { success: true };
    }),
    trackWhatsAppClick: publicProcedure.mutation(async () => {
      await db.trackMetric("whatsappClicks");
      return { success: true };
    }),
    trackPhoneClick: publicProcedure.mutation(async () => {
      await db.trackMetric("phoneClicks");
      return { success: true };
    }),
    trackEmailClick: publicProcedure.mutation(async () => {
      await db.trackMetric("emailClicks");
      return { success: true };
    }),
    trackMapClick: publicProcedure.mutation(async () => {
      await db.trackMetric("mapClicks");
      return { success: true };
    }),
    getAuditLogs: adminProcedure
      .input(z.object({ limit: z.number().int().min(1).max(200).default(50) }))
      .query(async ({ input }) => {
        return await db.getAuditLogs(input.limit);
      }),
  }),

  // ==================== CHATBOT ROUTES ====================
  chatbot: router({
    ask: publicProcedure
      .input(z.object({ message: z.string().min(1).max(500) }))
      .mutation(async ({ input }) => {
        const faqs = await db.getActiveFaqs();

        // Matching inteligente de FAQs — prioridad máxima para respuestas configuradas por el admin
        const findFaqMatch = (userMsg: string): string | null => {
          const normalizedMsg = userMsg
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9\s]/g, " ");
          const msgWords = normalizedMsg
            .split(/\s+/)
            .filter(w => w.length >= 2);
          const msgWordsSet = new Set(msgWords);

          let bestMatch: { answer: string; score: number } | null = null;

          for (const faq of faqs) {
            let score = 0;

            // 1. Match por keywords explícitas (máxima prioridad)
            const keywords = (faq.keywords || "")
              .split(",")
              .map(k =>
                k
                  .trim()
                  .toLowerCase()
                  .normalize("NFD")
                  .replace(/[\u0300-\u036f]/g, "")
              )
              .filter(k => k.length > 0);
            for (const kw of keywords) {
              if (normalizedMsg.includes(kw)) score += 10;
            }

            // 2. Match por palabras en la pregunta
            const questionWords = faq.question
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .replace(/[^a-z0-9\s]/g, " ")
              .split(/\s+/)
              .filter(w => w.length >= 2);
            let matchingWords = 0;
            for (const qw of questionWords) {
              if (msgWordsSet.has(qw)) matchingWords++;
            }
            if (questionWords.length > 0) {
              score += (matchingWords / questionWords.length) * 5;
            }

            // 3. Match por palabras en la respuesta (para preguntas muy específicas)
            const answerWords = faq.answer
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .replace(/[^a-z0-9\s]/g, " ")
              .split(/\s+/)
              .filter(w => w.length >= 3);
            for (const aw of answerWords.slice(0, 20)) {
              // Solo primeras 20 palabras para eficiencia
              if (msgWordsSet.has(aw)) score += 0.5;
            }

            // Umbral de confianza: necesita al menos una keyword o 30% de palabras de la pregunta
            if (score >= 1.5) {
              if (!bestMatch || score > bestMatch.score) {
                bestMatch = { answer: faq.answer, score };
              }
            }
          }

          return bestMatch ? bestMatch.answer : null;
        };

        // SIEMPRE intentar FAQ matching primero — respuestas configuradas por el admin tienen prioridad
        const faqMatch = findFaqMatch(input.message);
        await db.trackMetric("chatbotInteractions").catch(() => undefined);
        if (faqMatch) {
          return { response: faqMatch };
        }

        // Si no hay match en FAQs y no hay LLM configurado, dar mensaje de contacto
        if (!ENV.geminiApiKey) {
          return {
            response:
              "¡Hola! Para esa información específica, por favor escribinos al WhatsApp 15 3070-7350 o usá el formulario de contacto.",
          };
        }

        // Fallback al LLM solo si no hay FAQ match y está configurado
        const faqContext =
          faqs.length > 0
            ? faqs.map(f => `P: ${f.question}\nR: ${f.answer}`).join("\n\n")
            : "No hay preguntas frecuentes cargadas actualmente.";

        const systemPrompt = `Sos el asistente virtual de NewSwindon, un instituto de inglés con 35 años de trayectoria en Carapachay, Buenos Aires.
        
        PREGUNTAS FRECUENTES:
        ${faqContext}

        INSTRUCCIONES:
        - Responde siempre en español de Argentina (usá el "voseo": vos, tenés, vení).
        - Sé amable, profesional y muy conciso.
        - Si el usuario pregunta algo que está en las PREGUNTAS FRECUENTES, usá esa información.
        - Si no conocés la respuesta exacta, sugerí contactar por WhatsApp (15 3070-7350) o usar el formulario de contacto.
        - Máximo 3 oraciones por respuesta.`;

        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: input.message },
            ],
          });

          const messageContent = response.choices[0]?.message?.content;
          if (typeof messageContent === "string") {
            return { response: messageContent };
          }

          return {
            response:
              "¡Hola! Por favor escribinos al WhatsApp 15 3070-7350 o usá el formulario de contacto.",
          };
        } catch {
          return {
            response:
              "¡Hola! Por favor escribinos al WhatsApp 15 3070-7350 o usá el formulario de contacto.",
          };
        }
      }),

    listAll: adminProcedure.query(async () => {
      return await db.getAllFaqs();
    }),

    createFaq: adminProcedure
      .input(
        z.object({
          question: z
            .string()
            .min(5, "La pregunta debe tener al menos 5 caracteres"),
          answer: z
            .string()
            .min(10, "La respuesta debe tener al menos 10 caracteres"),
          category: z.string().optional(),
          isActive: z.boolean().optional(),
          displayOrder: z.number().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const created = await db.createFaq(input);
        await writeAdminAudit(ctx, "faq.create", "faq", created.id, {
          fields: Object.keys(input),
        });
        return created;
      }),

    updateFaq: adminProcedure
      .input(
        z.object({
          id: z.number(),
          question: z
            .string()
            .min(5, "La pregunta debe tener al menos 5 caracteres")
            .optional(),
          answer: z
            .string()
            .min(10, "La respuesta debe tener al menos 10 caracteres")
            .optional(),
          category: z.string().optional(),
          isActive: z.boolean().optional(),
          displayOrder: z.number().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        await db.updateFaq(id, data);
        await writeAdminAudit(ctx, "faq.update", "faq", id, {
          fields: Object.keys(data),
        });
        return { success: true };
      }),

    deleteFaq: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await writeAdminAudit(ctx, "faq.delete", "faq", input.id);
        await db.deleteFaq(input.id);
        return { success: true };
      }),
  }),

  // ==================== VISUAL PAGE EDITOR ROUTES ====================
  pages: router({
    getContent: superAdminProcedure
      .input(z.object({ pageSlug: z.enum(["home", "empresas"]) }))
      .query(async ({ input }) => db.getPageContent(input.pageSlug)),

    getPublished: publicProcedure
      .input(z.object({ pageSlug: z.enum(["home", "empresas"]) }))
      .query(async ({ input }) => db.getPublishedPageContent(input.pageSlug)),

    updateComponentProperties: superAdminProcedure
      .input(
        z.object({
          pageSlug: z.enum(["home", "empresas"]),
          componentId: z.string().trim().min(1).max(160),
          properties: z.record(z.string().max(64), z.unknown()).default({}),
          isVisible: z.boolean().optional(),
          changeReason: z.string().trim().max(200).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const updated = await db.updatePageComponent(
          input.pageSlug,
          input.componentId,
          input.properties,
          ctx.user.id,
          input.changeReason,
          input.isVisible
        );
        if (!updated) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "El componente no existe o ya no está disponible.",
          });
        }
        await writeAdminAudit(
          ctx,
          "pages.component.update",
          "page_component",
          undefined,
          { pageSlug: input.pageSlug, componentId: input.componentId }
        );
        return updated;
      }),

    reorderComponents: superAdminProcedure
      .input(
        z.object({
          pageSlug: z.enum(["home", "empresas"]),
          orders: z
            .array(
              z.object({
                componentId: z.string().trim().min(1).max(160),
                newOrder: z.number().int().min(0).max(10_000),
              })
            )
            .max(300),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await db.reorderPageComponents(
          input.pageSlug,
          input.orders,
          ctx.user.id
        );
        await writeAdminAudit(
          ctx,
          "pages.components.reorder",
          "page",
          undefined,
          { pageSlug: input.pageSlug, count: input.orders.length }
        );
        return { success: true };
      }),

    duplicateComponent: superAdminProcedure
      .input(
        z.object({
          pageSlug: z.enum(["home", "empresas"]),
          componentId: z.string().trim().min(1).max(160),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const duplicated = await db.duplicatePageComponent(
          input.pageSlug,
          input.componentId,
          ctx.user.id
        );
        if (!duplicated) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "El componente no existe.",
          });
        }
        await writeAdminAudit(
          ctx,
          "pages.component.duplicate",
          "page_component",
          undefined,
          { pageSlug: input.pageSlug, componentId: input.componentId }
        );
        return duplicated;
      }),

    deleteComponent: superAdminProcedure
      .input(
        z.object({
          pageSlug: z.enum(["home", "empresas"]),
          componentId: z.string().trim().min(1).max(160),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const deleted = await db.deletePageComponent(
          input.pageSlug,
          input.componentId,
          ctx.user.id
        );
        if (!deleted) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "El componente no existe.",
          });
        }
        await writeAdminAudit(
          ctx,
          "pages.component.delete",
          "page_component",
          undefined,
          { pageSlug: input.pageSlug, componentId: input.componentId }
        );
        return { success: true };
      }),

    getVersionHistory: superAdminProcedure
      .input(
        z.object({
          pageSlug: z.enum(["home", "empresas"]),
          componentId: z.string().trim().min(1).max(160).optional(),
        })
      )
      .query(async ({ input }) =>
        db.getPageVersionHistory(input.pageSlug, input.componentId)
      ),

    restoreVersion: superAdminProcedure
      .input(
        z.object({
          pageSlug: z.enum(["home", "empresas"]),
          componentId: z.string().trim().min(1).max(160),
          versionId: z.number().int().positive(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const restored = await db.restorePageVersion(
          input.pageSlug,
          input.componentId,
          input.versionId,
          ctx.user.id
        );
        if (!restored) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "La versión o el componente no existe.",
          });
        }
        await writeAdminAudit(
          ctx,
          "pages.component.restore",
          "page_component",
          undefined,
          {
            pageSlug: input.pageSlug,
            componentId: input.componentId,
            versionId: input.versionId,
          }
        );
        return restored;
      }),

    publishPage: superAdminProcedure
      .input(z.object({ pageSlug: z.enum(["home", "empresas"]) }))
      .mutation(async ({ input, ctx }) => {
        const result = await db.publishPageContent(input.pageSlug, ctx.user.id);
        await writeAdminAudit(ctx, "pages.publish", "page", undefined, {
          pageSlug: input.pageSlug,
          componentCount: result.componentCount,
        });
        return result;
      }),
  }),

  // ==================== CONTENT ROUTES ====================
  content: router({
    getAll: publicProcedure.query(async () => {
      return await db.getAllContentBlocks();
    }),

    getByKey: publicProcedure
      .input(z.object({ key: z.string().trim().min(1).max(100) }))
      .query(async ({ input }) => {
        const block = await db.getContentBlockByKey(input.key);
        return block ? block.value || (block as any).defaultValue : undefined;
      }),

    update: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user.role !== "super_admin" && ctx.user.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Solo administradores pueden editar contenidos",
          });
        }
        return next({ ctx });
      })
      .input(
        z.object({
          key: z.string().trim().min(1).max(100),
          value: z.string().max(5000),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Sanitización básica: limitar largo y strip tags peligrosos
        const sanitized = input.value
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
          .replace(/javascript:/gi, "")
          .slice(0, 5000); // Max 5000 chars
        await db.updateContentBlock(input.key, sanitized);
        await writeAdminAudit(ctx, "content.update", "content", undefined, {
          key: input.key,
        });
        return { success: true };
      }),

    reset: protectedProcedure
      .use(({ ctx, next }) => {
        if (ctx.user.role !== "super_admin" && ctx.user.role !== "admin") {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Solo administradores pueden resetear contenidos",
          });
        }
        return next({ ctx });
      })
      .input(z.object({ key: z.string() }))
      .mutation(async ({ input, ctx }) => {
        await db.resetContentBlock(input.key);
        await writeAdminAudit(ctx, "content.reset", "content", undefined, {
          key: input.key,
        });
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
