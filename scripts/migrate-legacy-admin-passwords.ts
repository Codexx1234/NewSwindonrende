import { and, eq, inArray, isNotNull } from "drizzle-orm";
import { users } from "../drizzle/schema";
import { getDb } from "../server/db";
import { logger } from "../server/_core/logger";
import { hashPassword } from "../server/passwordUtils";

const BCRYPT_HASH = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

export async function migrateLegacyAdminPasswords(): Promise<void> {
  const db = getDb();
  const admins = await db
    .select({
      id: users.id,
      email: users.email,
      password: users.password,
      role: users.role,
    })
    .from(users)
    .where(
      and(
        inArray(users.role, ["admin", "super_admin"]),
        isNotNull(users.password)
      )
    );

  let migrated = 0;
  for (const admin of admins) {
    if (!admin.password || BCRYPT_HASH.test(admin.password)) continue;

    // Historical TiDB rows could contain a line ending copied with the secret.
    // Remove only CR/LF suffixes; preserve all other characters exactly.
    const legacyPassword = admin.password.replace(/[\r\n]+$/, "");
    if (!legacyPassword) {
      logger.warn(
        { userId: admin.id, email: admin.email },
        "Legacy admin password is empty; leaving it unchanged"
      );
      continue;
    }

    await db
      .update(users)
      .set({
        password: hashPassword(legacyPassword),
        loginMethod: "local",
        updatedAt: new Date(),
      })
      .where(eq(users.id, admin.id));
    migrated += 1;
  }

  if (migrated > 0) {
    logger.warn(
      { migrated },
      "Migrated legacy plaintext administrator passwords to bcrypt"
    );
  }
}
