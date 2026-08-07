import { COOKIE_NAME, SPAM_DETECTED_ERR_MSG } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { ENV } from "./_core/env";
import { notifyOwner } from "./_core/notification";
import { invokeLLM } from "./_core/llm";
import {
  sendEmail,
  sendContactConfirmation,
  sendAdminNotification,
} from "./_core/email";
import { sdk } from "./_core/sdk";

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

/**
 * Definición principal del router de tRPC.
 * Organizado por módulos funcionales para facilitar la extensibilidad y legibilidad por IA.
 */
export const appRouter = router({
  // Rutas básicas de salud y estado del sistema
  system: systemRouter,

  // ==================== AUTH ROUTES ====================
  auth: router({
    me: publicProcedure.query(opts => {
      if (!opts.ctx.user) return null;
      const { password, ...safeUser } = opts.ctx.user;
      return safeUser;
    }),
    login: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const user = await db.getUserByEmail(input.email);
        if (!user || !user.password) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Credenciales inválidas",
          });
        }

        const { verifyPassword } = await import("./passwordUtils");
        const isValid = verifyPassword(input.password, user.password);

        if (!isValid) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Credenciales inválidas",
          });
        }

        const sessionToken = await sdk.createSessionToken(user.openId, {
          name: user.name || user.email || "Admin",
        });

        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, {
          ...cookieOptions,
          maxAge: 30 * 24 * 60 * 60 * 1000,
        });

        const { password: _, ...safeUser } = user;
        return { success: true, user: safeUser };
      }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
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
        return users.map(({ password, ...u }) => u);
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

        await db.createUser({
          openId: `local_${Date.now()}`,
          email: input.email,
          name: input.name,
          password: hashedPassword,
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
        })
      )
      .mutation(async ({ input }) => {
        if (input.honeypot) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: SPAM_DETECTED_ERR_MSG,
          });
        }
        const { honeypot, ...cleanInput } = input;

        const contact = await db.createContact({
          ...cleanInput,
          emailSent: false,
        });

        if (contact) {
          // 1. Auto-reply al usuario con plantilla bonita
          const confirmationResult = await sendContactConfirmation(
            input.email,
            input.fullName
          );

          // 2. Notificación al admin con plantilla completa
          const isEmpresa = input.contactType === "empresa";

          // Determinar email del administrador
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

          const toEmail = adminEmail || "admin@newswindon.com";

          const adminNotificationResult = await sendAdminNotification(toEmail, {
            fullName: input.fullName,
            email: input.email,
            phone: input.phone,
            contactType: isEmpresa ? "empresa" : "individual",
            companyName: input.companyName,
            employeeCount: input.employeeCount,
            age: input.age,
            currentLevel: input.currentLevel,
            courseInterest: input.courseInterest,
            message: input.message,
            source: input.source || "Sitio web",
          });

          await db.updateContact(contact.id, {
            emailSent: Boolean(confirmationResult && adminNotificationResult),
          });
        }

        await db.trackMetric("contactSubmissions");
        return {
          success: true,
          message:
            "¡Gracias por contactarnos! Te enviamos un email de confirmación y te responderemos a la brevedad.",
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
        await db.updateContact(id, data);

        await db.createAuditLog({
          userId: ctx.user.id,
          action: "UPDATE_CONTACT",
          entityType: "contact",
          entityId: id,
          details: JSON.stringify(data),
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
      .mutation(async ({ input }) => {
        return await db.createTestimonial(input);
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
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateTestimonial(id, data);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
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
      .mutation(async ({ input }) => {
        return await db.createGalleryImage(input);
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
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateGalleryImage(id, data);
        return { success: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteGalleryImage(input.id);
        return { success: true };
      }),
  }),

  // ==================== SETTINGS ROUTES ====================
  settings: router({
    get: publicProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ input }) => {
        return await db.getSetting(input.key);
      }),

    getAll: publicProcedure.query(async () => {
      const settings = await db.getAllSettings();
      const result: Record<string, string> = {};
      for (const s of settings) {
        result[s.key] = s.value;
      }
      return result;
    }),

    set: adminProcedure
      .input(z.object({ key: z.string(), value: z.string() }))
      .mutation(async ({ input }) => {
        await db.setSetting(input.key, input.value);
        return { success: true };
      }),

    setBulk: adminProcedure
      .input(z.array(z.object({ key: z.string(), value: z.string() })))
      .mutation(async ({ input }) => {
        await db.setSettingsBulk(input);
        return { success: true };
      }),

    runMaintenance: adminProcedure
      .input(z.object({ mode: z.enum(["rules", "ai"]).default("rules") }))
      .mutation(async ({ input }) => {
        const { exec } = await import("child_process");
        const { promisify } = await import("util");
        const execAsync = promisify(exec);

        const scriptPath =
          input.mode === "ai"
            ? "scripts/ai-fixer.py"
            : "scripts/manus-fixer.py";

        try {
          const { stdout, stderr } = await execAsync(`python3 ${scriptPath} .`);
          return {
            success: true,
            output: stdout,
            errors: stderr,
          };
        } catch (error: any) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `Error ejecutando mantenimiento: ${error.message}`,
            cause: error,
          });
        }
      }),
  }),

  // ==================== METRICS ROUTES ====================
  metrics: router({
    getRecent: adminProcedure
      .input(z.object({ days: z.number().default(7) }))
      .query(async ({ input }) => {
        return await db.getRecentMetrics(input.days);
      }),
    trackPageView: publicProcedure.mutation(async () => {
      await db.trackMetric("pageViews");
      return { success: true };
    }),
    trackWhatsAppClick: publicProcedure.mutation(async () => {
      await db.trackMetric("whatsappClicks" as any);
      return { success: true };
    }),
    getAuditLogs: adminProcedure
      .input(z.object({ limit: z.number().default(50) }))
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
              if (msgWords.includes(qw)) matchingWords++;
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
              if (msgWords.includes(aw)) score += 0.5;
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
        } catch (error) {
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
      .mutation(async ({ input }) => {
        return await db.createFaq(input);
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
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateFaq(id, data);
        return { success: true };
      }),

    deleteFaq: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteFaq(input.id);
        return { success: true };
      }),
  }),

  // ==================== CONTENT ROUTES ====================
  content: router({
    getAll: publicProcedure.query(async () => {
      return await db.getAllContentBlocks();
    }),

    getByKey: publicProcedure
      .input(z.object({ key: z.string() }))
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
          key: z.string(),
          value: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        // Sanitización básica: limitar largo y strip tags peligrosos
        const sanitized = input.value
          .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
          .replace(/javascript:/gi, "")
          .slice(0, 5000); // Max 5000 chars
        await db.updateContentBlock(input.key, sanitized);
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
      .mutation(async ({ input }) => {
        await db.resetContentBlock(input.key);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
