import { z } from "zod";
import { notifyOwner } from "./notification";
import { adminProcedure, publicProcedure, router } from "./trpc";
import * as db from "../db";
import { getRedisStatus } from "./redis";
import { ENV } from "./env";
import {
  isEmailConfigured,
  isGmailApiConfigured,
  isResendConfigured,
  isSmtpConfigured,
  sendEmail,
} from "./email";
import { TRPCError } from "@trpc/server";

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
          configured: isEmailConfigured(),
          hasApiKey: Boolean(ENV.resendApiKey),
          hasGmailApi: isGmailApiConfigured(),
          hasSmtp: isSmtpConfigured(),
          hasProvider:
            isGmailApiConfigured() || isResendConfigured() || isSmtpConfigured(),
          hasFrom: Boolean(ENV.emailFrom),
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
    if (!isEmailConfigured()) {
      throw new TRPCError({
        code: "PRECONDITION_FAILED",
        message:
          "El email todavía no está completo. Revisá GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET, GMAIL_REFRESH_TOKEN, GMAIL_USER y EMAIL_FROM en los secretos.",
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
        title: "El correo está conectado",
        message:
          "Este correo confirma que NewSwindon puede enviar emails desde el panel de administración.",
      },
      idempotencyKey: `system-test-${Date.now()}`,
    });

    if (!delivery) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message:
          "No se pudo enviar la prueba. Revisá los logs de Render y la configuración de Gmail API.",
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
