import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, randomBytes } from 'node:crypto';
import { and, eq, gt } from 'drizzle-orm';
import { db } from '@/db';
import { sessions, users } from '@/db/schema';

/**
 * Autenticación con sesiones en base de datos.
 * La cookie guarda un token aleatorio; en la BD solo se guarda su hash SHA-256,
 * así un robo de la base no permite suplantar sesiones.
 */
const COOKIE = 'jz_session';
const DURATION_MS = 30 * 24 * 60 * 60 * 1000;
const hash = (token: string) => createHash('sha256').update(token).digest('hex');

export async function createSession(userId: string) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + DURATION_MS);
  await db.insert(sessions).values({ id: hash(token), userId, expiresAt });
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', expires: expiresAt });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.id, hash(token)));
  jar.delete(COOKIE);
}

export type SessionUser = { id: string; name: string; email: string; phone: string | null; role: 'customer' | 'admin' };

/** Usuario actual (se consulta una sola vez por petición gracias a cache) */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [row] = await db.select({ id: users.id, name: users.name, email: users.email, phone: users.phone, role: users.role })
    .from(sessions).innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.id, hash(token)), gt(sessions.expiresAt, new Date()))).limit(1);
  return row ?? null;
});

export async function requireUser(next = '/cuenta') {
  const user = await getCurrentUser();
  if (!user) redirect(`/cuenta/ingresar?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) redirect('/cuenta/ingresar?next=/admin');
  if (user.role !== 'admin') redirect('/');
  return user;
}

/** Freno simple contra fuerza bruta: 5 intentos fallidos por correo cada 15 minutos */
const attempts = new Map<string, { n: number; until: number }>();
export function loginLocked(key: string) {
  const a = attempts.get(key);
  return !!a && a.n >= 5 && a.until > Date.now();
}
export function registerFailure(key: string) {
  const a = attempts.get(key);
  const fresh = !a || a.until < Date.now();
  attempts.set(key, { n: fresh ? 1 : a.n + 1, until: Date.now() + 15 * 60 * 1000 });
}
export function clearFailures(key: string) { attempts.delete(key); }
