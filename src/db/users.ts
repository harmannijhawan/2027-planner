import crypto from 'node:crypto';
import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { plannerPreferences, plannerSnapshots, users } from './schema.ts';
import { hashPassword, verifyPassword } from '../lib/session.ts';

export async function getOrCreateGoogleUser(uid: string, email: string, displayName: string) {
  try {
    const existingByEmail = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existingByEmail.length > 0) {
      const current = existingByEmail[0];
      if (current.uid !== uid && current.authProvider === 'password') {
        const [updated] = await db
          .update(users)
          .set({ displayName: displayName || current.displayName, updatedAt: new Date() })
          .where(eq(users.id, current.id))
          .returning();
        return updated;
      }
    }

    const [user] = await db
      .insert(users)
      .values({
        uid,
        email: email.toLowerCase(),
        displayName: displayName || 'Planner Friend',
        authProvider: 'google',
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: email.toLowerCase(),
          displayName: displayName || 'Planner Friend',
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Could not sync user profile right now.', { cause: error });
  }
}

export async function registerPasswordUser(email: string, password: string, displayName: string) {
  const normalizedEmail = email.trim().toLowerCase();
  try {
    const existing = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
    if (existing.length > 0) {
      return { conflict: true as const, user: null };
    }
    const uid = `local:${crypto.randomUUID()}`;
    const passwordHash = hashPassword(password);
    const [created] = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        displayName: displayName.trim() || normalizedEmail.split('@')[0] || 'Planner Friend',
        authProvider: 'password',
        passwordHash,
      })
      .returning();
    return { conflict: false as const, user: created };
  } catch (error) {
    console.error('Password registration failed:', error);
    throw new Error('Unable to create account right now.', { cause: error });
  }
}

export async function authenticatePasswordUser(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  try {
    const found = await db.select().from(users).where(eq(users.email, normalizedEmail)).limit(1);
    if (found.length === 0) {
      return { ok: false as const, reason: 'invalid' as const, user: null };
    }
    const user = found[0];
    if (!user.passwordHash) {
      return { ok: false as const, reason: 'google_only' as const, user: null };
    }
    if (!verifyPassword(password, user.passwordHash)) {
      return { ok: false as const, reason: 'invalid' as const, user: null };
    }
    return { ok: true as const, reason: 'ok' as const, user };
  } catch (error) {
    console.error('Password authentication failed:', error);
    throw new Error('Unable to sign in right now.', { cause: error });
  }
}

export async function findUserByUidOrEmail(uid: string, email: string) {
  try {
    const byUid = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (byUid.length > 0) return byUid[0];
    if (email) {
      const byEmail = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
      if (byEmail.length > 0) return byEmail[0];
    }
    return null;
  } catch (error) {
    console.error('Database user lookup failed:', error);
    throw new Error('Unable to load user profile.', { cause: error });
  }
}

export async function getPlannerSnapshot(userId: number) {
  try {
    const rows = await db
      .select()
      .from(plannerSnapshots)
      .where(eq(plannerSnapshots.userId, userId))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database snapshot fetch failed:', error);
    throw new Error('Unable to load saved planner data.', { cause: error });
  }
}

export async function upsertPlannerSnapshot(userId: number, dataJson: string) {
  try {
    const existing = await db
      .select({ version: plannerSnapshots.version })
      .from(plannerSnapshots)
      .where(eq(plannerSnapshots.userId, userId))
      .limit(1);
    const nextVersion = (existing[0]?.version ?? 0) + 1;
    const [saved] = await db
      .insert(plannerSnapshots)
      .values({
        userId,
        dataJson,
        version: nextVersion,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: plannerSnapshots.userId,
        set: {
          dataJson,
          version: nextVersion,
          updatedAt: new Date(),
        },
      })
      .returning();
    return saved;
  } catch (error) {
    console.error('Database snapshot upsert failed:', error);
    throw new Error('Unable to save planner data.', { cause: error });
  }
}

export async function upsertPreferences(
  userId: number,
  prefs: {
    plannerTitle: string;
    themeId: string;
    fontPair: string;
    coverId: string;
    weekStart: string;
    animationsEnabled: boolean;
    decorationsEnabled: boolean;
  },
) {
  try {
    const [saved] = await db
      .insert(plannerPreferences)
      .values({ userId, ...prefs, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: plannerPreferences.userId,
        set: { ...prefs, updatedAt: new Date() },
      })
      .returning();
    return saved;
  } catch (error) {
    console.error('Database preferences upsert failed:', error);
    throw new Error('Unable to save preferences.', { cause: error });
  }
}
