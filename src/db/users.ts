import { db } from './index.ts';
import { users } from './schema.ts';
import { eq } from 'drizzle-orm';

export async function getOrCreateUser(uid: string, email: string) {
  // Try to find the user first
  const existingUser = await db.select().from(users).where(eq(users.uid, uid));
  if (existingUser && existingUser.length > 0) {
    return existingUser[0];
  }
  
  // Create if not exists
  const result = await db.insert(users)
    .values({
      id: uid,
      uid,
      email,
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: {
        email,
      },
    })
    .returning();

  return result[0];
}
