import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { and, eq, gt, sql } from 'drizzle-orm';
import { getDb } from '$lib/server/db';
import { sessions, users } from '$lib/server/db/schema';
import { serverEnv } from '$lib/server/env';

const KEYLEN = 64;

export function hashPassword(password: string): string {
	const salt = randomBytes(16).toString('hex');
	const hash = scryptSync(password, salt, KEYLEN).toString('hex');
	return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
	const [scheme, salt, hash] = stored.split('$');
	if (scheme !== 'scrypt' || !salt || !hash) return false;
	const candidate = scryptSync(password, salt, KEYLEN);
	const expected = Buffer.from(hash, 'hex');
	if (candidate.length !== expected.length) return false;
	return timingSafeEqual(candidate, expected);
}

function hashToken(token: string): string {
	return createHash('sha256').update(token).digest('hex');
}

const SESSION_DAYS = 30;

export async function createSession(userId: number): Promise<{ token: string; expiresAt: Date }> {
	const token = randomBytes(32).toString('hex');
	const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 3600 * 1000);
	await getDb()
		.insert(sessions)
		.values({ id: hashToken(token), userId, expiresAt });
	return { token, expiresAt };
}

export async function getUserFromSession(token: string) {
	const db = getDb();
	const rows = await db
		.select({ id: users.id, email: users.email })
		.from(sessions)
		.innerJoin(users, eq(sessions.userId, users.id))
		.where(and(eq(sessions.id, hashToken(token)), gt(sessions.expiresAt, new Date())))
		.limit(1);
	return rows[0] ?? null;
}

export async function deleteSession(token: string): Promise<void> {
	await getDb().delete(sessions).where(eq(sessions.id, hashToken(token)));
}

export async function findUserByEmail(email: string) {
	const rows = await getDb()
		.select()
		.from(users)
		.where(eq(users.email, email.toLowerCase()))
		.limit(1);
	return rows[0] ?? null;
}

/**
 * Crée le premier compte administrateur à partir de ADMIN_EMAIL / ADMIN_PASSWORD
 * si la table est vide. Permet un déploiement sans étape manuelle.
 */
export async function ensureAdminUser(): Promise<void> {
	const db = getDb();
	const [{ count }] = await db
		.select({ count: sql<number>`count(*)::int` })
		.from(users);
	if (count > 0) return;

	const email = serverEnv.adminEmail.toLowerCase().trim();
	const password = serverEnv.adminPassword;
	if (!email || !password) {
		console.warn(
			'[auth] Aucun utilisateur et ADMIN_EMAIL/ADMIN_PASSWORD non définis : impossible de se connecter à l’administration.'
		);
		return;
	}
	await db.insert(users).values({ email, passwordHash: hashPassword(password) });
	console.info(`[auth] Compte administrateur créé pour ${email}`);
}

export async function purgeExpiredSessions(): Promise<void> {
	await getDb().delete(sessions).where(sql`${sessions.expiresAt} < now()`);
}

export async function countUsers(): Promise<number> {
	const [row] = await getDb()
		.select({ count: sql<number>`count(*)::int` })
		.from(users);
	return row?.count ?? 0;
}

export const SESSION_COOKIE = 'envolee_session';

export const sessionCookieOptions = (expiresAt: Date) => ({
	path: '/',
	httpOnly: true,
	sameSite: 'lax' as const,
	secure: serverEnv.appUrl.startsWith('https'),
	expires: expiresAt
});

export async function requireUser(user: { id: number; email: string } | null) {
	if (user) return user;
	throw new Error('Non autorisé');
}
