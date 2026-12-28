'use server';
import { and, eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { db } from '@/db';
import { favorites, orderItems, orders, reviews, skinProfiles } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { reviewSchema } from '@/lib/validators';
import type { FormState } from './misc';

export async function toggleFavorite(productId: number): Promise<'added' | 'removed' | 'login'> {
  const user = await getCurrentUser();
  if (!user) return 'login';
  const deleted = await db.delete(favorites).where(and(eq(favorites.userId, user.id), eq(favorites.productId, productId))).returning();
  if (deleted.length) return 'removed';
  await db.insert(favorites).values({ userId: user.id, productId }).onConflictDoNothing();
  return 'added';
}

export async function getFavoriteIds(): Promise<Set<number>> {
  const user = await getCurrentUser();
  if (!user) return new Set();
  const rows = await db.select({ id: favorites.productId }).from(favorites).where(eq(favorites.userId, user.id));
  return new Set(rows.map((r) => r.id));
}

/** Reseñas: una por cliente y producto; se marca "compra verificada" si lo compró y fue entregado */
export async function submitReview(_: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: 'Inicia sesión para dejar tu reseña' };
  const parsed = reviewSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: 'Revisa tu reseña', errors: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const { productId, rating, title, body } = parsed.data;
  const [bought] = await db.select({ n: sql<number>`count(*)`.mapWith(Number) }).from(orderItems).innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(and(eq(orders.userId, user.id), eq(orderItems.productId, productId), eq(orders.status, 'entregado')));
  await db.insert(reviews).values({ productId, userId: user.id, rating, title, body, verified: (bought?.n ?? 0) > 0 })
    .onConflictDoUpdate({ target: [reviews.productId, reviews.userId], set: { rating, title, body, createdAt: new Date() } });
  revalidatePath('/producto/[slug]', 'page');
  return { ok: true, message: '¡Gracias! Tu reseña ya está publicada.' };
}

export async function saveSkinProfile(data: { skinType: string; concern: string; sensitivity: string; ageRange: string; routine: { am: number[]; pm: number[] } }) {
  const user = await getCurrentUser();
  if (!user) return false;
  await db.insert(skinProfiles).values({ userId: user.id, ...data, updatedAt: new Date() })
    .onConflictDoUpdate({ target: skinProfiles.userId, set: { ...data, updatedAt: new Date() } });
  return true;
}
