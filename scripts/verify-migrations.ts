process.env.NODE_ENV = "production";

const { closeDatabase, runMigrations } = await import("../server/db");
const { seedComplete } = await import("../server/seed-complete");
const { migrateLegacyAdminPasswords } = await import(
  "./migrate-legacy-admin-passwords"
);

try {
  await runMigrations();
  await seedComplete();
  await migrateLegacyAdminPasswords();
  console.log("PostgreSQL migrations and production seed completed successfully");
} catch (error) {
  console.error("PostgreSQL production database preparation failed", error);
  process.exitCode = 1;
} finally {
  await closeDatabase();
}
