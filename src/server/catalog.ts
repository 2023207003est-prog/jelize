import 'server-only';
import { and, asc, desc, eq, gt, gte, ilike, inArray, isNull, lte, or, sql, type SQL } from 'drizzle-orm';
import { db } from '@/db';
import { categories, products, promotions, reviews, users } from '@/db/schema';

/** Calificación promedio y cantidad de reseñas aprobadas */
const ratingAvg = sql<number>`coalesce((select round(avg(r.rating)::numeric, 1) from reviews r where r.product_id = "products"."id" and r.status = 'aprobada'), 0)`.mapWith(Number);
const ratingCount = sql<number>`(select count(*) from reviews r where r.product_id = "products"."id" and r.status = 'aprobada')`.mapWith(Number);

export const productCardFields = {
  id: products.id, slug: products.slug, name: products.name, tagline: products.tagline, priceCents: products.priceCents,
  compareAtCents: products.compareAtCents, image: products.image, gallery: products.gallery, size: products.size, stock: products.stock,
  categoryId: products.categoryId, isBestseller: products.isBestseller, isNew: products.isNew, rating: ratingAvg, reviewCount: ratingCount,
};
export type ProductCardData = Awaited<ReturnType<typeof getBestsellers>>[number] & { promoBadge?: string | null };

export const getCategories = () => db.select().from(categories).orderBy(asc(categories.sortOrder));

/** Promociones vigentes (activas y dentro de fechas) */
export async function getActivePromotions() {
  const now = new Date();
  return db.select().from(promotions).where(and(
    eq(promotions.active, true),
    or(isNull(promotions.startsAt), lte(promotions.startsAt, now)),
    or(isNull(promotions.endsAt), gte(promotions.endsAt, now)),
  ));
}

/** Etiqueta de promoción para cada producto según su categoría */
export async function withPromoBadges<T extends { categoryId: number }>(items: T[]) {
  const promos = await getActivePromotions();
  return items.map((p) => ({ ...p, promoBadge: promos.find((x) => x.categoryId === p.categoryId && x.type !== 'envio_gratis_desde')?.badge ?? null }));
}

export async function getBestsellers(limit = 8) {
  return db.select(productCardFields).from(products).where(and(eq(products.active, true), eq(products.isBestseller, true))).orderBy(desc(ratingCount)).limit(limit);
}

export type ShopFilters = { q?: string; categoria?: string; piel?: string; preocupacion?: string; min?: number; max?: number; orden?: string; ofertas?: boolean };

export async function searchProducts(f: ShopFilters) {
  const where: SQL[] = [eq(products.active, true)];
  if (f.q) {
    const q = `%${f.q.trim()}%`;
    where.push(or(ilike(products.name, q), ilike(products.tagline, q), ilike(products.description, q), sql`exists (select 1 from jsonb_array_elements(${products.ingredients}) i where i->>'name' ilike ${q})`)!);
  }
  if (f.categoria) where.push(eq(categories.slug, f.categoria));
  if (f.piel) where.push(sql`${f.piel} = any(${products.skinTypes})`);
  if (f.preocupacion) where.push(sql`${f.preocupacion} = any(${products.concerns})`);
  if (f.min !== undefined) where.push(gte(products.priceCents, f.min * 100));
  if (f.max !== undefined) where.push(lte(products.priceCents, f.max * 100));
  if (f.ofertas) where.push(gt(products.compareAtCents, products.priceCents));
  const order = { 'precio-asc': asc(products.priceCents), 'precio-desc': desc(products.priceCents), valorados: desc(ratingAvg), nuevos: desc(products.createdAt) }[f.orden ?? ''] ?? desc(products.isBestseller);
  return db.select(productCardFields).from(products).innerJoin(categories, eq(categories.id, products.categoryId)).where(and(...where)).orderBy(order, asc(products.id));
}

export async function getProductBySlug(slug: string) {
  const [p] = await db.select({ product: products, category: categories, rating: ratingAvg, reviewCount: ratingCount })
    .from(products).innerJoin(categories, eq(categories.id, products.categoryId)).where(and(eq(products.slug, slug), eq(products.active, true))).limit(1);
  return p ?? null;
}

export async function getProductReviews(productId: number) {
  return db.select({ id: reviews.id, rating: reviews.rating, title: reviews.title, body: reviews.body, verified: reviews.verified, createdAt: reviews.createdAt, author: users.name })
    .from(reviews).innerJoin(users, eq(users.id, reviews.userId))
    .where(and(eq(reviews.productId, productId), eq(reviews.status, 'aprobada'))).orderBy(desc(reviews.createdAt)).limit(30);
}

export async function getRelated(productId: number, categoryId: number, step: string) {
  return db.select(productCardFields).from(products)
    .where(and(eq(products.active, true), sql`${products.id} <> ${productId}`, sql`(${products.categoryId} <> ${categoryId} or ${products.routineStep} <> ${step})`, sql`${products.routineStep} <> 'kit'`))
    .orderBy(desc(products.isBestseller), asc(products.id)).limit(4);
}

export async function getProductsByIds(ids: number[]) {
  if (!ids.length) return [];
  return db.select(productCardFields).from(products).where(inArray(products.id, ids));
}

export async function getFeaturedReviews(limit = 6) {
  return db.select({ id: reviews.id, rating: reviews.rating, title: reviews.title, body: reviews.body, author: users.name, product: products.name, slug: products.slug, image: products.image })
    .from(reviews).innerJoin(users, eq(users.id, reviews.userId)).innerJoin(products, eq(products.id, reviews.productId))
    .where(and(eq(reviews.status, 'aprobada'), eq(reviews.rating, 5), eq(reviews.verified, true))).orderBy(desc(reviews.createdAt)).limit(limit);
}

export async function getQuizCatalog() {
  return db.select({ ...productCardFields, routineStep: products.routineStep, timeOfUse: products.timeOfUse, skinTypes: products.skinTypes, concerns: products.concerns })
    .from(products).where(eq(products.active, true));
}
