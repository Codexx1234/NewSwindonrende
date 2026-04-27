import { z } from "zod";
import { fromError } from "zod-validation-error";

const envSchema = z.object({
  VITE_APP_ID: z.string().min(1).default("newswindon-local"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET should be at least 16 characters"),
  DATABASE_URL: z.string().min(1),
  INITIAL_ADMIN_EMAIL: z.string().email().optional().default("admin@newswindon.com"),
  INITIAL_ADMIN_PASSWORD: z.string().optional().default("admin1234"),
  GEMINI_API_KEY: z.string().optional(),
  EMAIL_HOST: z.string().optional(),
  EMAIL_PORT: z.string().default("587").transform(Number),
  EMAIL_SECURE: z.string().default("false").transform(v => v === "true"),
  EMAIL_USER: z.string().optional(),
  EMAIL_PASSWORD: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
  ADMIN_EMAIL: z.string().email().optional(),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error("❌ Invalid environment variables:");
  console.error(fromError(_env.error).toString());
  process.exit(1);
}

export const ENV = {
  appId: _env.data.VITE_APP_ID,
  cookieSecret: _env.data.JWT_SECRET,
  databaseUrl: _env.data.DATABASE_URL,
  initialAdminEmail: _env.data.INITIAL_ADMIN_EMAIL,
  initialAdminPassword: _env.data.INITIAL_ADMIN_PASSWORD,
  geminiApiKey: _env.data.GEMINI_API_KEY ?? "",
  emailHost: _env.data.EMAIL_HOST ?? "",
  emailPort: _env.data.EMAIL_PORT,
  emailSecure: _env.data.EMAIL_SECURE,
  emailUser: _env.data.EMAIL_USER ?? "",
  emailPassword: _env.data.EMAIL_PASSWORD ?? "",
  emailFrom: _env.data.EMAIL_FROM ?? "",
  adminEmail: _env.data.ADMIN_EMAIL ?? "admin@newswindon.com",
  isProduction: _env.data.NODE_ENV === "production",
};
