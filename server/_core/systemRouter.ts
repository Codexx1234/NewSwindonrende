import { z } from "zod";
import { notifyOwner } from "./notification";
import { adminProcedure, publicProcedure, router } from "./trpc";
import * as db from "../db";
import { getRedisStatus } from "./redis";
import { ENV } from "./env";
import { sendEmail } from "./email";
import { TRPCError } from "@trpc/server";

function buildGoogleCallbackUrl() {
  if (ENV.googleRedirectUri) return ENV.googleRedirectUri;
  if (!ENV.publicSiteUrl) return "";

  try {
    return new URL("/api/oauth/google/callback", ENV.publicSiteUrl).toString();
  } catch {
    return "";
  }
}

async function resolveNotificationEmail() {
  return (
    (await db.getSetting("admin_email")) ||
    (await db.getSetting("google_admin_email")) ||
    (await db.getSetting("site_email")) ||
    ENV.adminEmail ||
    ENV.initialAdminEmail ||
    ""
  );
}

export const systemRouter = router({
  health: publicProcedure
    .input(
      z.object({
        timestamp: z.number().min(0, "timestamp cannot be negative"),
      })
    )
    .query(() => ({
      ok: true,
    })),

  status: adminProcedure.query(async () => {
    let database: "ok" | "unavailable" = "ok";
    try {
      await db.checkDatabaseHealth();
    } catch {
      database = "unavailable";
    }

    return {
      database,
      cache: getRedisStatus(),
      integrations: {
        resend: {
          configured: Boolean(ENV.resendApiKey && ENV.emailFrom),
          hasApiKey: Boolean(ENV.resendApiKey),
          hasFrom: Boolean(ENV.emailFrom),
        },
        googleOAuth: {
          configured: Boolean(
            ENV.googleClientId &&
            ENV.googleClientSecret &&
            (ENV.googleRedirectUri || !ENV.isProduction) &&
            ENV.googleAllowedEmails.length > 0
          ),
          hasClientId: Boolean(ENV.googleClientId),
          hasClientSecret: Boolean(ENV.googleClientSecret),
          hasRedirectUri: Boolean(ENV.googleRedirectUri),
          allowedEmailCount: ENV.googleAllowedEmails.length,
          callbackUrl: buildGoogleCallbackUrl(),
        },
        uploads: {
          cloudinaryConfigured: Boolean(
            ENV.cloudinaryCloudName && ENV.cloudinaryUploadPreset
          ),
        },
      },
      checkedAt: new Date().toISOString(),
    };
  }),

  sendTestEmail: adminProcedure.mutation(async () => {
    if (!ENV.resendApiKey || !ENV.emailFrom) {
      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message:
          "Resend todavía no está completo. Revisá RESEND_API_KEY y EMAIL_FROM en los secretos.",
      });
    }

    const toEmail = await resolveNotificationEmail();
    if (!toEmail) {
      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message:
          "No hay un email destino configurado. Guardá primero el email de notificaciones.",
      });
    }

    const delivery = await sendEmail({
      to: toEmail,
      subject: "Prueba de correo | NewSwindon",
      template: "system-test",
      context: {
        title: "Resend está conectado",
        message:
          "Este correo confirma que NewSwindon puede enviar emails desde el panel de administración.",
      },
      idempotencyKey: `system-test-${Date.now()}`,
    });

    if (!delivery) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message:
          "No se pudo enviar la prueba. Revisá los logs de Render y la verificación del dominio en Resend.",
      });
    }

    return { success: true };
  }),

  notifyOwner: adminProcedure
    .input(
      z.object({
        title: z.string().trim().min(1, "title is required").max(160),
        content: z.string().trim().min(1, "content is required").max(4_000),
      })
    )
    .mutation(async ({ input }) => {
      const delivered = await notifyOwner(input);
      return {
        success: delivered,
      } as const;
    }),
});
