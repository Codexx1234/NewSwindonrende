process.env.NODE_ENV = "production";

const { closeDatabase, runMigrations } = await import("../server/db");
const { seedComplete } = await import("../server/seed-complete");

try {
  await runMigrations();
  await seedComplete();
  console.log("PostgreSQL migrations and production seed completed successfully");
} catch {
  console.error("PostgreSQL production database preparation failed");
  process.exitCode = 1;
} finally {
  await closeDatabase();
}
