import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import postgres from "postgres";

const runningOnRender =
  process.env.RENDER === "true" || Boolean(process.env.RENDER_SERVICE_ID);

if (!runningOnRender) {
  console.log("Render database preparation skipped outside Render");
  process.exit(0);
}

const explicitMigrationUrl =
  process.env.DATABASE_MIGRATION_URL?.trim() ||
  process.env.DATABASE_URL_UNPOOLED?.trim();
const runtimeUrl = process.env.DATABASE_URL?.trim();
let databaseUrl = explicitMigrationUrl || runtimeUrl;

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

// Neon runtime traffic normally uses the pooled endpoint. Session-level advisory
// locks and schema changes should use the direct endpoint, so derive it when no
// explicit migration URL was configured.
if (
  !explicitMigrationUrl &&
  parsedUrl.hostname.toLowerCase().includes("-pooler")
) {
  parsedUrl.hostname = parsedUrl.hostname.replace(/-pooler/i, "");
  databaseUrl = parsedUrl.toString();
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
  fingerprintHash.update(
    await readFile(new URL(`../${file}`, import.meta.url))
  );
}
const fingerprint = fingerprintHash.digest("hex").slice(0, 24);
const resetRequested = Boolean(process.env.ADMIN_PASSWORD_RESET?.trim());
const localHost = ["localhost", "127.0.0.1"].includes(
  parsedUrl.hostname.toLowerCase()
);
const lockName = "newswindon:render-db-prepare";

// Keep one physical direct session open for the entire child migration so the
// PostgreSQL advisory lock cannot disappear halfway through a concurrent deploy.
const sql = postgres(databaseUrl, {
  max: 1,
  prepare: false,
  connect_timeout: 10,
  idle_timeout: 0,
  ssl: localHost ? false : { rejectUnauthorized: true },
});

let lockHeld = false;
try {
  await sql`SELECT pg_advisory_lock(hashtext(${lockName}))`;
  lockHeld = true;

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
  const shouldPrepare = resetRequested || rows.length === 0;

  if (!shouldPrepare) {
    console.log(
      `Database schema/seed fingerprint ${fingerprint} already applied`
    );
  } else {
    console.log(
      resetRequested
        ? "Preparing database because an admin password reset was requested"
        : `Preparing database for schema/seed fingerprint ${fingerprint}`
    );

    const command = process.platform === "win32" ? "pnpm.cmd" : "pnpm";
    const result = spawnSync(command, ["db:migrate"], {
      stdio: "inherit",
      env: {
        ...process.env,
        NODE_ENV: "production",
        // Force the child migration to use the same direct connection selected
        // above, even when runtime DATABASE_URL points at the Neon pooler.
        DATABASE_MIGRATION_URL: databaseUrl,
      },
    });

    if (result.error) throw result.error;
    if (result.status !== 0) {
      throw new Error(
        `Database migration command exited with status ${result.status ?? "unknown"}`
      );
    }

    await sql`
      INSERT INTO deployment_migrations (fingerprint)
      VALUES (${fingerprint})
      ON CONFLICT (fingerprint) DO UPDATE SET applied_at = NOW()
    `;
    console.log(
      `Database preparation completed for fingerprint ${fingerprint}`
    );
  }
} catch (error) {
  console.error("Database preparation failed", error);
  process.exitCode = 1;
} finally {
  if (lockHeld) {
    await sql`SELECT pg_advisory_unlock(hashtext(${lockName}))`.catch(
      () => undefined
    );
  }
  await sql.end({ timeout: 5 }).catch(() => undefined);
}

if (process.exitCode) process.exit(process.exitCode);
