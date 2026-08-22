process.env.NODE_ENV = "production";

const { closeDatabase, runMigrations } = await import("../server/db");

try {
  await runMigrations();
  console.log("PostgreSQL migrations verified successfully");
} catch {
  console.error("PostgreSQL migration verification failed");
  process.exitCode = 1;
} finally {
  await closeDatabase();
}
