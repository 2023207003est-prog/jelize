'use server';
import bcrypt from 'bcryptjs';
import { sql } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db } from '@/db';
import { users } from '@/db/schema';
import { clearFailures, createSession, destroySession, loginLocked, registerFailure } from '@/lib/auth';
import { loginSchema, registerSchema } from '@/lib/validators';
import type { FormState } from './misc';

const safeNext = (v: FormDataEntryValue | null) => { const s = String(v ?? ''); return s.startsWith('/') && !s.startsWith('//') ? s : '/cuenta'; };
const fieldErrors = (issues: { path: PropertyKey[]; message: string }[]) => Object.fromEntries(issues.map((i) => [String(i.path[0]), i.message]));

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: 'Revisa los campos marcados', errors: fieldErrors(parsed.error.issues) };
  const { name, email, phone, password } = parsed.data;
  const [exists] = await db.select({ id: users.id }).from(users).where(sql`lower(${users.email}) = ${email}`).limit(1);
  if (exists) return { ok: false, message: 'Ya existe una cuenta con ese correo', errors: { email: 'Este correo ya está registrado' } };
  const [user] = await db.insert(users).values({ name, email, phone: phone || null, passwordHash: await bcrypt.hash(password, 12) }).returning({ id: users.id });
  await createSession(user!.id);
  redirect(safeNext(form.get('next')));
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: 'Revisa los campos marcados', errors: fieldErrors(parsed.error.issues) };
  const { email, password } = parsed.data;
  if (loginLocked(email)) return { ok: false, message: 'Demasiados intentos. Vuelve a intentarlo en 15 minutos.' };
  const [user] = await db.select().from(users).where(sql`lower(${users.email}) = ${email}`).limit(1);
  // Se compara siempre un hash para no revelar si el correo existe (mismo tiempo de respuesta)
  const ok = await bcrypt.compare(password, user?.passwordHash ?? '$2a$12$C6UzMDM.H6dfI/f/IKcEeO5yWvT6yQ7rG3.0bZ0nqQ9yqJZbYzGGa');
  if (!user || !ok) { registerFailure(email); return { ok: false, message: 'Correo o contraseña incorrectos' }; }
  clearFailures(email);
  await createSession(user.id);
  redirect(user.role === 'admin' && safeNext(form.get('next')) === '/cuenta' ? '/admin' : safeNext(form.get('next')));
}

export async function logout() {
  await destroySession();
  redirect('/');
}
