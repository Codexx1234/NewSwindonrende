import { z } from "zod";
import { notifyOwner } from "./notification";
import { adminProcedure, publicProcedure, router } from "./trpc";
import { checkDatabaseHealth } from "../db";
import { getRedisStatus } from "./redis";
import { ENV } from "./env";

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
      await checkDatabaseHealth();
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
