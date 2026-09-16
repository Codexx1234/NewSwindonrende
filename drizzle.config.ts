import { defineConfig } from "drizzle-kit";

const databaseUrl = [
  process.env.DATABASE_MIGRATION_URL,
  process.env.DATABASE_URL_UNPOOLED,
  process.env.DATABASE_URL,
]
  .map(value => value?.trim())
  .find(Boolean);

export default defineConfig({
  dialect: "postgresql",
  schema: "./drizzle/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: databaseUrl ?? "",
  },
});
