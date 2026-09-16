import { eq, sql } from "drizzle-orm";
import {
  auditLogs,
  pagesContent,
  pagesContentVersions,
  users,
  type User,
} from "../../drizzle/schema";
import { getDb } from "../db";

export function normalizeUserEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const normalizedEmail = normalizeUserEmail(email);
  const rows = await getDb()
    .select()
    .from(users)
    .where(sql`LOWER(${users.email}) = ${normalizedEmail}`)
    .limit(1);
  return rows[0] ?? null;
}

/**
 * Deletes an account without losing historical audit/page records. Existing
 * PostgreSQL installations may still have pre-migration NO ACTION foreign keys,
 * so references are explicitly nulled before deleting the user.
 */
export async function deleteUserPreservingHistory(userId: number): Promise<void> {
  await getDb().transaction(async tx => {
    await tx
      .update(auditLogs)
      .set({ userId: null })
      .where(eq(auditLogs.userId, userId));
    await tx
      .update(pagesContent)
      .set({ updatedBy: null })
      .where(eq(pagesContent.updatedBy, userId));
    await tx
      .update(pagesContentVersions)
      .set({ changedBy: null })
      .where(eq(pagesContentVersions.changedBy, userId));
    await tx.delete(users).where(eq(users.id, userId));
  });
}
