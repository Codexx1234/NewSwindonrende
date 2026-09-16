import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import postgres from "postgres";

const runningOnRender =
  process.env.RENDER === "true" || Boolean(process.env.RENDER_SERVICE_ID);

if (!runningOnRender) {
  console.log("Render database preparation skipped outside Render");
  process.exit(0);
}

const databaseUrl =
  process.env.DATABASE_MIGRATION_URL?.trim() ||
  process.env.DATABASE_URL_UNPOOLED?.trim() ||
  process.env.DATABASE_URL?.trim();

if (!databaseUrl) {
  console.error("Database preparation failed: no PostgreSQL URL is configured");
  process.exit(1);
}

let parsedUrl;
try {
  parsedUrl = new URL(databaseUrl);
} catch {
  console.error("Database preparation failed: database URL is malformed");
  process.exit(1);
}
if (!["postgres:", "postgresql:"].includes(parsedUrl.protocol)) {
  console.error("Database preparation failed: database URL is not PostgreSQL");
  process.exit(1);
}

const fingerprintFiles = [
  "drizzle/schema.ts",
  "server/db.ts",
  "server/seed-complete.ts",
  "scripts/verify-migrations.ts",
  "scripts/migrate-legacy-admin-passwords.ts",
];
const fingerprintHash = createHash("sha256");
for (const file of fingerprintFiles) {
  fingerprintHash.update(file);
  fingerprintHash.update(await readFile(new URL(`../${file}`, import.meta.url)));
}
const fingerprint = fingerprintHash.digest("hex").slice(0, 24);
const resetRequested = Boolean(process.env.ADMIN_PASSWORD_RESET?.trim());
const localHost = ["localhost", "127.0.0.1"].includes(
  parsedUrl.hostname.toLowerCase()
);

const postgresOptions = {
  max: 1,
  prepare: false,
  connect_timeout: 10,
  idle_timeout: 5,
  ssl: localHost ? false : { rejectUnauthorized: false },
};

const sql = postgres(databaseUrl, postgresOptions);
let shouldPrepare = resetRequested;
try {
  await sql.unsafe(`
    CREATE TABLE IF NOT EXISTS deployment_migrations (
      fingerprint TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const rows = await sql`
    SELECT fingerprint
    FROM deployment_migrations
    WHERE fingerprint = ${fingerprint}
    LIMIT 1
  `;
  shouldPrepare ||= rows.length === 0;
} catch (error) {
  console.error("Database preparation preflight failed", error);
  process.exitCode = 1;
  shouldPrepare = false;
} finally {
  await sql.end({ timeout: 5 }).catch(() => undefined);
}

if (process.exitCode) process.exit(process.exitCode);

if (!shouldPrepare) {
  console.log(`Database schema/seed fingerprint ${fingerprint} already applied`);
  process.exit(0);
}

console.log(
  resetRequested
    ? "Preparing database because an admin password reset was requested"
    : `Preparing database for schema/seed fingerprint ${fingerprint}`
);

const command = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
const result = spawnSync(command, ["db:migrate"], {
  stdio: "inherit",
  env: { ...process.env, NODE_ENV: "production" },
});

if (result.error) {
  console.error("Database preparation could not start", result.error);
  process.exit(1);
}
if (result.status !== 0) process.exit(result.status ?? 1);

const confirmSql = postgres(databaseUrl, postgresOptions);
try {
  await confirmSql`
    INSERT INTO deployment_migrations (fingerprint)
    VALUES (${fingerprint})
    ON CONFLICT (fingerprint) DO UPDATE SET applied_at = NOW()
  `;
} finally {
  await confirmSql.end({ timeout: 5 }).catch(() => undefined);
}

console.log(`Database preparation completed for fingerprint ${fingerprint}`);
