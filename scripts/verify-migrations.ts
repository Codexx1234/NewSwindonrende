process.env.NODE_ENV = "production";

const { closeDatabase, getDb, runMigrations } = await import("../server/db");
const { seedComplete } = await import("../server/seed-complete");
const { users } = await import("../drizzle/schema");
const { hashPassword } = await import("../server/passwordUtils");
const { eq } = await import("drizzle-orm");

function isBcryptHash(value: string) {
  return /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(value);
}

async function migrateLegacyAdminPasswords() {
  const db = getDb();
  const existingUsers = await db.select().from(users);
  let migrated = 0;

  for (const user of existingUsers) {
    if (
      (user.role === "admin" || user.role === "super_admin") &&
      user.password &&
      !isBcryptHash(user.password)
    ) {
      await db
        .update(users)
        .set({
          password: hashPassword(user.password),
          loginMethod: "local",
          updatedAt: new Date(),
        })
        .where(eq(users.id, user.id));
      migrated += 1;
    }
  }

  if (migrated > 0) {
    console.warn(
      `Migrated ${migrated} legacy admin password(s) from plaintext to bcrypt.`
    );
  }
}

try {
  await runMigrations();
  await seedComplete();
  await migrateLegacyAdminPasswords();
  console.log("PostgreSQL migrations and production seed completed successfully");
} catch {
  console.error("PostgreSQL production database preparation failed");
  process.exitCode = 1;
} finally {
  await closeDatabase();
}
