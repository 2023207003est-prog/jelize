'use server';
import { randomBytes } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/db';
import { complaints, newsletter } from '@/db/schema';
import { dni, email, phone } from '@/lib/validators';

export type FormState = { ok: boolean; message: string; errors?: Record<string, string> } | null;

export async function subscribeNewsletter(_: FormState, form: FormData): Promise<FormState> {
  const parsed = email.safeParse(form.get('email'));
  if (!parsed.success) return { ok: false, message: 'Escribe un correo válido' };
  await db.insert(newsletter).values({ email: parsed.data }).onConflictDoNothing();
  return { ok: true, message: '¡Listo! Revisa tu correo: te enviamos el cupón BIENVENIDA10.' };
}

const complaintSchema = z.object({
  kind: z.enum(['reclamo', 'queja']), name: z.string().trim().min(3).max(120), dni, email, phone,
  orderCode: z.string().trim().max(20).optional(), detail: z.string().trim().min(20, 'Describe lo ocurrido (mínimo 20 caracteres)').max(2000),
  request: z.string().trim().min(5, 'Indica tu pedido').max(1000),
});

/** Libro de Reclamaciones virtual (Código de Protección y Defensa del Consumidor, Ley 29571) */
export async function submitComplaint(_: FormState, form: FormData): Promise<FormState> {
  const parsed = complaintSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: 'Revisa los campos marcados', errors: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const code = `LR-${new Date().getFullYear()}-${randomBytes(3).toString('hex').toUpperCase()}`;
  await db.insert(complaints).values({ ...parsed.data, code });
  return { ok: true, message: `Registramos tu ${parsed.data.kind} con el código ${code}. Te responderemos en un plazo máximo de 15 días hábiles.` };
}
