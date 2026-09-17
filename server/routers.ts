import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import {
  COOKIE_NAME,
  SESSION_EXPIRATION_MS,
  SPAM_DETECTED_ERR_MSG,
} from "@shared/const";
import type { Request } from "express";
import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import {
  isEmailConfigured,
  isGmailApiConfigured,
  isResendConfigured,
  isSmtpConfigured,
  sendAdminNotification,
  sendContactConfirmation,
} from "./_core/email";
import { ENV } from "./_core/env";
import { invokeLLM } from "./_core/llm";
import { logger, serializeError } from "./_core/logger";
import {
  getLoginLockoutRemainingMs,
  recordFailedLogin,
  resetLoginFailures,
} from "./_core/rateLimit";
import { getSessionCookie, sdk } from "./_core/sdk";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import * as db from "./db";
import { listContactsPage } from "./services/contact.service";

type AuditEvent = Parameters<typeof db.createAuditLog>[0];

type AuditRequestContext = {
  req: Request;
  user: { id: number };
};

const PUBLIC_SETTING_KEYS = [
  "feature_chatbot",
  "site_phone",
  "site_email",
  "site_address",
  "site_hours",
  "site_latitude",
  "site_longitude",
] as const;

const ADMIN_SETTING_KEYS = [
  ...PUBLIC_SETTING_KEYS,
  "feature_inscriptions",
  "google_admin_email",
  "admin_email",
] as const;

const publicSettingKeys = new Set<string>(PUBLIC_SETTING_KEYS);
const adminSettingKeys = new Set<string>(ADMIN_SETTING_KEYS);
const publicSettingKeySchema = z.enum(PUBLIC_SETTING_KEYS);
const adminSettingKeySchema = z
  .string()
  .trim()
  .refine(
    key => adminSettingKeys.has(key),
    "Clave de configuración no permitida"
  );
const contactPrioritySchema = z.enum(["low", "normal", "high", "urgent"]);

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

const contactSubmitSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "El nombre debe tener al menos 2 caracteres")
      .max(100),
    email: z.string().trim().toLowerCase().email("Email inválido").max(254),
    phone: z.string().trim().max(20).optional(),
    age: z.string().trim().max(50).optional(),
    currentLevel: z.string().trim().max(100).optional(),
    courseInterest: z.string().trim().max(255).optional(),
    message: z.string().trim().max(1000).optional(),
    contactType: z.enum(["individual", "empresa"]).default("individual"),
    companyName: z.string().trim().max(255).optional(),
    employeeCount: z.string().trim().max(50).optional(),
    honeypot: z.string().max(200).optional(),
    source: z.string().trim().max(100).optional(),
    utmSource: z.string().trim().max(150).optional(),
    utmMedium: z.string().trim().max(150).optional(),
    utmCampaign: z.string().trim().max(200).optional(),
    referrer: z.string().trim().max(500).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.contactType === "empresa" && !value.companyName?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["companyName"],
        message: "El nombre de la empresa es obligatorio.",
      });
    }
  });

const safeGalleryUrlSchema = z
  .string()
  .trim()
  .min(1, "La URL de la imagen es obligatoria")
  .max(2_000)
  .refine(
    value =>
      (value.startsWith("/") && !value.startsWith("//")) ||
      /^https:\/\/[^\s<>"']+$/i.test(value),
    "La imagen debe usar una ruta local o una URL HTTPS válida"
  );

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
      { err: serializeError(error), action: event.action },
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
  await writeAuditLogSafely(ctx.req, {
    userId: ctx.user.id,
    action,
    entityType,
    entityId,
    details: details ? JSON.stringify(details) : undefined,
  });
}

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
      message: "Acceso denegado. Solo el superadministrador.",
    });
  }
  return next({ ctx });
});

function redactConfigured(value: string) {
  return Boolean(value && value.trim());
}

function normalizeSettingValue(key: string, value: string) {
  const normalized = value.trim();

  if (key === "feature_chatbot" || key === "feature_inscriptions") {
    if (normalized !== "true" && normalized !== "false") {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "El valor del feature flag debe ser true o false.",
      });
    }
    return normalized;
  }

  if (
    (key === "site_email" ||
      key === "admin_email" ||
      key === "google_admin_email") &&
    normalized !== ""
  ) {
    const parsed = z.string().email().safeParse(normalized);
    if (!parsed.success) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "El email configurado no es válido.",
      });
    }
    return parsed.data.toLowerCase();
  }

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

export const appRouter = router({
  system: systemRouter,

  ops: router({
    configStatus: adminProcedure.query(() => ({
      resend: {
        configured: isEmailConfigured(),
        hasApiKey: redactConfigured(ENV.resendApiKey),
        hasGmailApi: isGmailApiConfigured(),
        hasSmtp: isSmtpConfigured(),
        hasProvider:
          isGmailApiConfigured() || isResendConfigured() || isSmtpConfigured(),
        hasFrom: redactConfigured(ENV.emailFrom),
      },
      uploads: {
        cloudinaryConfigured:
          redactConfigured(ENV.cloudinaryCloudName) &&
          redactConfigured(ENV.cloudinaryUploadPreset),
        fallback: ENV.isProduction ? "disabled" : "local",
      },
    })),
  }),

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
          email: z.string().trim().toLowerCase().email().max(254),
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
        if (!verifyPassword(input.password, user.password)) {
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

    listUsers: superAdminProcedure.query(async () => {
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

    createUser: superAdminProcedure
      .input(
        z.object({
          email: z.string().trim().toLowerCase().email().max(254),
          name: z.string().trim().min(1).max(120),
          password: z.string().min(8).max(128),
          role: z.enum(["admin", "super_admin"]).default("admin"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const existing = await db.getUserByEmail(input.email);
        if (existing) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "El email ya está registrado.",
          });
        }

        const { hashPassword } = await import("./passwordUtils");
        const createdUser = await db.createUser({
          openId: `local_${randomUUID()}`,
          email: input.email,
          name: input.name,
          password: hashPassword(input.password),
          role: input.role,
          loginMethod: "local",
        });
        await writeAdminAudit(ctx, "user.create", "user", createdUser.id, {
          role: input.role,
          loginMethod: "local",
        });
        return { success: true };
      }),

    deleteUser: superAdminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ input, ctx }) => {
        const users = await db.getAllUsers();
        const targetUser = users.find(user => user.id === input.id);
        if (!targetUser) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Usuario no encontrado.",
          });
        }
        if (input.id === ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "No podés eliminar tu propio usuario.",
          });
        }
        if (
          targetUser.role === "super_admin" &&
          users.filter(user => user.role === "super_admin").length <= 1
        ) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Debe quedar al menos un superadministrador.",
          });
        }

        await db.deleteUser(input.id);
        await writeAdminAudit(ctx, "user.delete", "user", input.id, {
          role: targetUser.role,
        });
        return { success: true };
      }),
  }),

  contacts: router({
    stats: adminProcedure.query(async () => db.getContactStats()),

    submit: publicProcedure
      .input(contactSubmitSchema)
      .mutation(async ({ input }) => {
        if (input.honeypot) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: SPAM_DETECTED_ERR_MSG,
          });
        }

        const { honeypot: _honeypot, ...cleanInput } = input;
        const isChatbotLead = input.source?.toLowerCase() === "chatbot";
        const contact = await db.createContact({
          ...cleanInput,
          ...(isChatbotLead ? { priority: "high", tags: "chatbot" } : {}),
          emailSent: false,
        });

        if (!contact) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "No se pudo guardar la consulta.",
          });
        }

        const isEmpresa = input.contactType === "empresa";
        let adminEmail = await db.getSetting("admin_email");
        if (!adminEmail) adminEmail = await db.getSetting("google_admin_email");
        if (!adminEmail) adminEmail = await db.getSetting("site_email");
        if (!adminEmail) adminEmail = ENV.adminEmail;
        if (!adminEmail) {
          try {
            const users = await db.getAllUsers();
            adminEmail =
              users.find(user => user.role === "super_admin")?.email ||
              users.find(user => user.role === "admin")?.email ||
              "";
          } catch (error) {
            logger.warn(
              { err: serializeError(error) },
              "Unable to resolve an administrator email from users"
            );
          }
        }

        const toEmail =
          adminEmail || ENV.initialAdminEmail || ENV.adminEmail || "";
        const [confirmationResult, adminNotificationResult] = await Promise.all(
          [
            sendContactConfirmation(
              input.email,
              input.fullName,
              toEmail || undefined,
              `contact-confirmation-${contact.id}`,
              {
                contactType: input.contactType,
                courseInterest: input.courseInterest,
              }
            ),
            toEmail
              ? sendAdminNotification(toEmail, {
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
                })
              : Promise.resolve(null),
          ]
        );

        const emailSent = Boolean(
          confirmationResult && adminNotificationResult
        );
        const postSaveResults = await Promise.allSettled([
          db.updateContact(contact.id, { emailSent }),
          db.trackMetric("contactSubmissions"),
        ]);
        if (postSaveResults.some(result => result.status === "rejected")) {
          logger.warn(
            { contactId: contact.id },
            "Contact saved but a post-save bookkeeping step failed"
          );
        }

        return {
          success: true,
          emailSent,
          message: emailSent
            ? "Recibimos tu consulta y te enviamos una confirmación por email. Te responderemos a la brevedad."
            : "Recibimos tu consulta correctamente. Te responderemos a la brevedad por email o WhatsApp.",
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
            search: z.string().trim().max(100).optional(),
          })
          .optional()
      )
      .query(async ({ input }) => db.getAllContacts(input)),

    exportAll: adminProcedure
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
            search: z.string().trim().max(100).optional(),
          })
          .optional()
      )
      .mutation(async ({ input, ctx }) => {
        const exported = await db.exportContacts(input);
        await writeAdminAudit(ctx, "contact.export", "contact", undefined, {
          count: exported.length,
          filters: input || {},
        });
        return exported;
      }),

    listPage: adminProcedure
      .input(contactListQuerySchema)
      .query(async ({ input }) => listContactsPage(input)),

    getById: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .query(async ({ input }) => db.getContactById(input.id)),

    update: adminProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          fullName: z.string().trim().min(2).max(100).optional(),
          email: z.string().trim().toLowerCase().email().max(254).optional(),
          phone: z.string().trim().max(20).optional(),
          age: z.string().trim().max(50).optional(),
          currentLevel: z.string().trim().max(100).optional(),
          courseInterest: z.string().trim().max(255).optional(),
          message: z.string().trim().max(1000).optional(),
          companyName: z.string().trim().max(255).optional(),
          employeeCount: z.string().trim().max(50).optional(),
          priority: contactPrioritySchema.optional(),
          tags: z.string().trim().max(300).optional(),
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
          notes: z.string().trim().max(5000).optional(),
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

        const updated = await db.updateContact(id, data);
        if (!updated) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Contacto no encontrado.",
          });
        }
        await writeAdminAudit(ctx, "contact.update", "contact", id, {
          fields: Object.keys(data),
        });
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ input, ctx }) => {
        const existing = await db.getContactById(input.id);
        if (!existing) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Contacto no encontrado.",
          });
        }
        await db.deleteContact(input.id);
        await writeAdminAudit(ctx, "contact.delete", "contact", input.id);
        return { success: true };
      }),
  }),

  testimonials: router({
    list: publicProcedure.query(async () => db.getActiveTestimonials()),
    listAll: adminProcedure.query(async () => db.getAllTestimonials(false)),

    create: adminProcedure
      .input(
        z.object({
          authorName: z.string().trim().min(2).max(120),
          authorRole: z.string().trim().max(160).optional(),
          content: z.string().trim().min(5).max(2_000),
          rating: z.number().int().min(1).max(5).optional(),
          isActive: z.boolean().optional(),
          displayOrder: z.number().int().min(0).max(10_000).optional(),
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
          id: z.number().int().positive(),
          authorName: z.string().trim().min(2).max(120).optional(),
          authorRole: z.string().trim().max(160).optional(),
          content: z.string().trim().min(5).max(2_000).optional(),
          rating: z.number().int().min(1).max(5).optional(),
          isActive: z.boolean().optional(),
          displayOrder: z.number().int().min(0).max(10_000).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        const updated = await db.updateTestimonial(id, data);
        if (!updated) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Testimonio no encontrado.",
          });
        }
        await writeAdminAudit(ctx, "testimonial.update", "testimonial", id, {
          fields: Object.keys(data),
        });
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ input, ctx }) => {
        await db.deleteTestimonial(input.id);
        await writeAdminAudit(
          ctx,
          "testimonial.delete",
          "testimonial",
          input.id
        );
        return { success: true };
      }),
  }),

  gallery: router({
    list: publicProcedure.query(async () => db.getActiveGalleryImages()),
    listAll: adminProcedure.query(async () => db.getAllGalleryImages(false)),

    create: adminProcedure
      .input(
        z.object({
          url: safeGalleryUrlSchema,
          caption: z.string().trim().max(500).optional(),
          displayOrder: z.number().int().min(0).max(10_000).default(0),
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
          id: z.number().int().positive(),
          url: safeGalleryUrlSchema.optional(),
          caption: z.string().trim().max(500).optional(),
          displayOrder: z.number().int().min(0).max(10_000).optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        const updated = await db.updateGalleryImage(id, data);
        if (!updated) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Imagen no encontrada.",
          });
        }
        await writeAdminAudit(ctx, "gallery.update", "gallery", id, {
          fields: Object.keys(data),
        });
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ input, ctx }) => {
        await db.deleteGalleryImage(input.id);
        await writeAdminAudit(ctx, "gallery.delete", "gallery", input.id);
        return { success: true };
      }),
  }),

  settings: router({
    get: publicProcedure
      .input(z.object({ key: publicSettingKeySchema }))
      .query(async ({ input }) => db.getSetting(input.key)),

    getAll: publicProcedure.query(async () => {
      const settings = await db.getAllSettings();
      const result: Record<string, string> = {};
      for (const setting of settings) {
        if (publicSettingKeys.has(setting.key)) {
          result[setting.key] = setting.value;
        }
      }
      return result;
    }),

    getAllAdmin: adminProcedure.query(async () => {
      const settings = await db.getAllSettings();
      const result: Record<string, string> = {};
      for (const setting of settings) result[setting.key] = setting.value;
      return result;
    }),

    set: adminProcedure
      .input(
        z.object({
          key: adminSettingKeySchema,
          value: z.string().max(500),
        })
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
              key: adminSettingKeySchema,
              value: z.string().max(500),
            })
          )
          .min(1)
          .max(ADMIN_SETTING_KEYS.length)
      )
      .mutation(async ({ input, ctx }) => {
        const uniqueKeys = new Set(input.map(item => item.key));
        if (uniqueKeys.size !== input.length) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "La configuración contiene claves duplicadas.",
          });
        }
        await db.setSettingsBulk(normalizeSettingUpdates(input));
        await writeAdminAudit(ctx, "settings.set_bulk", "setting", undefined, {
          keys: input.map(({ key }) => key),
        });
        return { success: true };
      }),

    runMaintenance: superAdminProcedure
      .input(z.object({ mode: z.enum(["rules", "ai"]).default("rules") }))
      .mutation(async ({ input }) => {
        if (ENV.isProduction) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message:
              "El mantenimiento automático está deshabilitado en producción.",
          });
        }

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
          return { success: true, output: stdout, errors: stderr };
        } catch (error) {
          logger.error(
            { err: serializeError(error), mode: input.mode },
            "Maintenance execution failed"
          );
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "No se pudo ejecutar el mantenimiento.",
          });
        }
      }),
  }),

  metrics: router({
    getRecent: adminProcedure
      .input(z.object({ days: z.number().int().min(1).max(90).default(7) }))
      .query(async ({ input }) => db.getRecentMetrics(input.days)),
    getPerformanceSummary: adminProcedure
      .input(z.object({ days: z.number().int().min(1).max(90).default(30) }))
      .query(async ({ input }) => db.getPerformanceVitalSummary(input.days)),
    getPerformanceTrend: adminProcedure
      .input(z.object({ days: z.number().int().min(1).max(90).default(30) }))
      .query(async ({ input }) => db.getPerformanceVitalTrend(input.days)),
    getLeadInsights: adminProcedure
      .input(z.object({ days: z.number().int().min(1).max(90).default(30) }))
      .query(async ({ input }) => db.getContactInsights(input.days)),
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
      .query(async ({ input }) => db.getAuditLogs(input.limit)),
  }),

  chatbot: router({
    ask: publicProcedure
      .input(z.object({ message: z.string().trim().min(1).max(500) }))
      .mutation(async ({ input }) => {
        const faqs = await db.getActiveFaqs();

        const findFaqMatch = (userMessage: string): string | null => {
          const normalizedMessage = userMessage
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9\s]/g, " ");
          const messageWords = normalizedMessage
            .split(/\s+/)
            .filter(word => word.length >= 2);
          const messageWordSet = new Set(messageWords);
          let bestMatch: { answer: string; score: number } | null = null;

          for (const faq of faqs) {
            let score = 0;
            const keywords = (faq.keywords || "")
              .split(",")
              .map(keyword =>
                keyword
                  .trim()
                  .toLowerCase()
                  .normalize("NFD")
                  .replace(/[\u0300-\u036f]/g, "")
              )
              .filter(keyword => keyword.length >= 2);
            for (const keyword of keywords) {
              if (normalizedMessage.includes(keyword)) score += 10;
            }

            const questionWords = faq.question
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .replace(/[^a-z0-9\s]/g, " ")
              .split(/\s+/)
              .filter(word => word.length >= 2);
            const matchingWords = questionWords.filter(word =>
              messageWordSet.has(word)
            ).length;
            if (questionWords.length > 0) {
              score += (matchingWords / questionWords.length) * 5;
            }

            const answerWords = faq.answer
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .replace(/[^a-z0-9\s]/g, " ")
              .split(/\s+/)
              .filter(word => word.length >= 3)
              .slice(0, 20);
            for (const answerWord of answerWords) {
              if (messageWordSet.has(answerWord)) score += 0.5;
            }

            if (score >= 1.5 && (!bestMatch || score > bestMatch.score)) {
              bestMatch = { answer: faq.answer, score };
            }
          }

          return bestMatch?.answer ?? null;
        };

        const faqMatch = findFaqMatch(input.message);
        void db.trackMetric("chatbotInteractions").catch(() => undefined);
        const normalizedMessage = input.message
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        const hasLeadIntent =
          /(precio|arancel|inscrib|anotar|contact|whatsapp|llamar|empresa|curso|cambridge|horario|clase|consulta|info|informacion|vacante)/i.test(
            normalizedMessage
          );

        if (faqMatch) {
          return {
            response: hasLeadIntent
              ? `${faqMatch}\n\nSi querés, dejá tus datos en el chat y te contactamos.`
              : faqMatch,
          };
        }

        if (!ENV.geminiApiKey) {
          return {
            response:
              "¡Hola! Para esa información específica, por favor escribinos al WhatsApp 15 3070-7350 o usá el formulario de contacto.",
          };
        }

        const faqContext =
          faqs.length > 0
            ? faqs
                .slice(0, 50)
                .map(
                  faq =>
                    `P: ${faq.question.slice(0, 300)}\nR: ${faq.answer.slice(0, 1_000)}`
                )
                .join("\n\n")
            : "No hay preguntas frecuentes cargadas actualmente.";

        const systemPrompt = `Sos el asistente virtual de NewSwindon, un instituto de inglés con 35 años de trayectoria en Carapachay, Buenos Aires.

PREGUNTAS FRECUENTES:
${faqContext}

INSTRUCCIONES:
- Respondé siempre en español de Argentina usando voseo.
- Sé amable, profesional y muy conciso.
- Priorizá la información de las preguntas frecuentes.
- Si detectás interés real en inscribirse, precio, horarios, empresas, Cambridge o contacto, invitá a dejar nombre, email y teléfono en el chat.
- Si no conocés la respuesta exacta, sugerí contactar por WhatsApp (15 3070-7350) o dejar una consulta desde el chat.
- No inventes precios, horarios, promociones ni políticas.
- Máximo 2 oraciones cortas por respuesta.`;

        try {
          const response = await invokeLLM({
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: input.message },
            ],
          });
          const messageContent = response.choices[0]?.message?.content;
          if (typeof messageContent === "string" && messageContent.trim()) {
            return { response: messageContent.trim() };
          }
        } catch (error) {
          logger.warn(
            { err: serializeError(error) },
            "Chatbot LLM fallback failed"
          );
        }

        return {
          response:
            "¡Hola! Por favor escribinos al WhatsApp 15 3070-7350 o usá el formulario de contacto.",
        };
      }),

    listAll: adminProcedure.query(async () => db.getAllFaqs()),

    createFaq: adminProcedure
      .input(
        z.object({
          question: z.string().trim().min(5).max(300),
          answer: z.string().trim().min(10).max(4_000),
          keywords: z.string().trim().max(500).optional(),
          category: z.string().trim().max(100).optional(),
          isActive: z.boolean().optional(),
          displayOrder: z.number().int().min(0).max(10_000).optional(),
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
          id: z.number().int().positive(),
          question: z.string().trim().min(5).max(300).optional(),
          answer: z.string().trim().min(10).max(4_000).optional(),
          keywords: z.string().trim().max(500).optional(),
          category: z.string().trim().max(100).optional(),
          isActive: z.boolean().optional(),
          displayOrder: z.number().int().min(0).max(10_000).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        const updated = await db.updateFaq(id, data);
        if (!updated) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Pregunta frecuente no encontrada.",
          });
        }
        await writeAdminAudit(ctx, "faq.update", "faq", id, {
          fields: Object.keys(data),
        });
        return { success: true };
      }),

    deleteFaq: adminProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ input, ctx }) => {
        await db.deleteFaq(input.id);
        await writeAdminAudit(ctx, "faq.delete", "faq", input.id);
        return { success: true };
      }),
  }),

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
        const componentIds = input.orders.map(order => order.componentId);
        if (new Set(componentIds).size !== componentIds.length) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "No se puede reordenar el mismo componente dos veces.",
          });
        }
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

  content: router({
    getAll: publicProcedure.query(async () => db.getAllContentBlocks()),

    getByKey: publicProcedure
      .input(z.object({ key: z.string().trim().min(1).max(100) }))
      .query(async ({ input }) => {
        const block = await db.getContentBlockByKey(input.key);
        return block ? block.value || block.defaultValue : undefined;
      }),

    update: adminProcedure
      .input(
        z.object({
          key: z.string().trim().min(1).max(100),
          value: z.string().max(5_000),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const sanitized = input.value
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
          .replace(/javascript:/gi, "")
          .slice(0, 5_000);
        await db.updateContentBlock(input.key, sanitized);
        await writeAdminAudit(ctx, "content.update", "content", undefined, {
          key: input.key,
        });
        return { success: true };
      }),

    reset: adminProcedure
      .input(z.object({ key: z.string().trim().min(1).max(100) }))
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
