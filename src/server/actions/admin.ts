'use server';
import { and, eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { db } from '@/db';
import { coupons, inventoryMovements, orderItems, orders, products, promotions, reviews, roulettePrizes } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import type { FormState } from './misc';

const errs = (issues: { path: PropertyKey[]; message: string }[]) => Object.fromEntries(issues.map((i) => [String(i.path[0]), i.message]));

// ---------- Pedidos ----------
const STATUSES = ['pendiente_pago', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado'] as const;

/** Cambia el estado del pedido. Si se cancela, devuelve el stock al inventario (una sola vez). */
export async function updateOrderStatus(orderId: number, status: (typeof STATUSES)[number]) {
  await requireAdmin();
  if (!STATUSES.includes(status)) return;
  await db.transaction(async (tx) => {
    const [o] = await tx.select().from(orders).where(eq(orders.id, orderId)).for('update');
    if (!o || o.status === status) return;
    if (status === 'cancelado' && o.status !== 'cancelado') {
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
      for (const i of items) await tx.update(products).set({ stock: sql`${products.stock} + ${i.quantity}` }).where(eq(products.id, i.productId));
      await tx.insert(inventoryMovements).values(items.map((i) => ({ productId: i.productId, delta: i.quantity, reason: 'cancelacion', orderId })));
    }
    await tx.update(orders).set({ status, updatedAt: new Date(), ...(status === 'cancelado' && o.paymentStatus !== 'aprobado' ? { paymentStatus: 'rechazado' as const } : {}) }).where(eq(orders.id, orderId));
  });
  revalidatePath('/admin', 'layout');
}

export async function verifyPayment(orderId: number, approve: boolean) {
  await requireAdmin();
  await db.update(orders).set(approve ? { paymentStatus: 'aprobado', status: 'pagado', updatedAt: new Date() } : { paymentStatus: 'rechazado', updatedAt: new Date() })
    .where(and(eq(orders.id, orderId), sql`${orders.paymentStatus} <> 'aprobado'`));
  revalidatePath('/admin', 'layout');
}

// ---------- Productos ----------
const productSchema = z.object({
  name: z.string().trim().min(3).max(140), tagline: z.string().trim().min(3).max(200), description: z.string().trim().min(20),
  categoryId: z.coerce.number().int().positive(), price: z.coerce.number().positive('Precio inválido'), compareAt: z.coerce.number().nonnegative().optional().or(z.literal('')),
  stock: z.coerce.number().int().min(0), size: z.string().trim().min(1).max(30), sku: z.string().trim().min(3).max(30),
  image: z.string().trim().min(1), howToUse: z.string().trim().min(5), routineStep: z.enum(['limpieza', 'tonico', 'serum', 'hidratante', 'proteccion', 'mascarilla', 'ojos', 'labios', 'cuerpo', 'kit']),
  timeOfUse: z.enum(['am', 'pm', 'ambos']), isBestseller: z.coerce.boolean().optional(), isNew: z.coerce.boolean().optional(), active: z.coerce.boolean().optional(),
});
const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(form.get('id')) || null;
  const parsed = productSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: 'Revisa los campos marcados', errors: errs(parsed.error.issues) };
  const d = parsed.data;
  const values = {
    name: d.name, tagline: d.tagline, description: d.description, categoryId: d.categoryId, priceCents: Math.round(d.price * 100),
    compareAtCents: d.compareAt ? Math.round(Number(d.compareAt) * 100) : null, size: d.size, sku: d.sku, image: d.image, howToUse: d.howToUse,
    routineStep: d.routineStep, timeOfUse: d.timeOfUse, isBestseller: !!d.isBestseller, isNew: !!d.isNew, active: !!d.active,
    skinTypes: form.getAll('skinTypes').map(String), concerns: form.getAll('concerns').map(String),
  };
  try {
    if (id) {
      const [prev] = await db.select({ stock: products.stock }).from(products).where(eq(products.id, id));
      await db.update(products).set({ ...values, stock: d.stock }).where(eq(products.id, id));
      if (prev && prev.stock !== d.stock) await db.insert(inventoryMovements).values({ productId: id, delta: d.stock - prev.stock, reason: d.stock > prev.stock ? 'reposicion' : 'ajuste' });
    } else {
      const [p] = await db.insert(products).values({ ...values, stock: d.stock, slug: `${slugify(d.name)}-${Date.now().toString(36).slice(-4)}`, gallery: [d.image], ingredients: [] }).returning({ id: products.id });
      await db.insert(inventoryMovements).values({ productId: p!.id, delta: d.stock, reason: 'reposicion' });
    }
  } catch (e) {
    if ((e as { code?: string }).code === '23505') return { ok: false, message: 'Ya existe un producto con ese SKU', errors: { sku: 'SKU repetido' } };
    throw e;
  }
  revalidatePath('/', 'layout');
  redirect('/admin/productos?ok=1');
}

export async function quickUpdateProduct(id: number, patch: { stock?: number; active?: boolean; priceCents?: number }) {
  await requireAdmin();
  const [prev] = await db.select({ stock: products.stock }).from(products).where(eq(products.id, id));
  if (!prev) return;
  const set: Partial<typeof products.$inferInsert> = {};
  if (patch.stock !== undefined && Number.isInteger(patch.stock) && patch.stock >= 0) set.stock = patch.stock;
  if (patch.active !== undefined) set.active = patch.active;
  if (patch.priceCents !== undefined && patch.priceCents > 0) set.priceCents = patch.priceCents;
  if (!Object.keys(set).length) return;
  await db.update(products).set(set).where(eq(products.id, id));
  if (set.stock !== undefined && set.stock !== prev.stock) await db.insert(inventoryMovements).values({ productId: id, delta: set.stock - prev.stock, reason: set.stock > prev.stock ? 'reposicion' : 'ajuste' });
  revalidatePath('/', 'layout');
}

// ---------- Cupones ----------
const couponSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{4,30}$/, 'Solo letras, números y guiones (4 a 30)'), description: z.string().trim().min(3).max(160),
  type: z.enum(['porcentaje', 'monto_fijo', 'envio_gratis']), value: z.coerce.number().min(0), minSubtotal: z.coerce.number().min(0).default(0),
  maxUses: z.coerce.number().int().positive().optional().or(z.literal('')), expiresAt: z.string().optional(),
});
export async function createCoupon(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = couponSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: 'Revisa los campos', errors: errs(parsed.error.issues) };
  const d = parsed.data;
  if (d.type === 'porcentaje' && (d.value <= 0 || d.value > 90)) return { ok: false, message: 'El porcentaje debe estar entre 1 y 90', errors: { value: 'Entre 1 y 90' } };
  try {
    await db.insert(coupons).values({ code: d.code, description: d.description, type: d.type, value: d.type === 'monto_fijo' ? Math.round(d.value * 100) : Math.round(d.value), minSubtotalCents: Math.round(d.minSubtotal * 100), maxUses: d.maxUses ? Number(d.maxUses) : null, expiresAt: d.expiresAt ? new Date(`${d.expiresAt}T23:59:59-05:00`) : null });
  } catch (e) {
    if ((e as { code?: string }).code === '23505') return { ok: false, message: 'Ese código ya existe', errors: { code: 'Código repetido' } };
    throw e;
  }
  revalidatePath('/admin/cupones');
  return { ok: true, message: `Cupón ${d.code} creado` };
}
export async function toggleCoupon(id: number, active: boolean) { await requireAdmin(); await db.update(coupons).set({ active }).where(eq(coupons.id, id)); revalidatePath('/admin/cupones'); }

// ---------- Promociones ----------
const promoSchema = z.object({
  name: z.string().trim().min(3).max(120), badge: z.string().trim().min(2).max(30), type: z.enum(['porcentaje_categoria', 'lleva_x_paga_y', 'envio_gratis_desde']),
  categoryId: z.coerce.number().int().optional().or(z.literal('')), percent: z.coerce.number().int().min(1).max(90).optional().or(z.literal('')),
  buyQty: z.coerce.number().int().min(2).optional().or(z.literal('')), payQty: z.coerce.number().int().min(1).optional().or(z.literal('')), minSubtotal: z.coerce.number().min(0).optional().or(z.literal('')),
  endsAt: z.string().optional(),
});
export async function createPromotion(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = promoSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { ok: false, message: 'Revisa los campos', errors: errs(parsed.error.issues) };
  const d = parsed.data;
  if (d.type === 'lleva_x_paga_y' && (!d.buyQty || !d.payQty || Number(d.payQty) >= Number(d.buyQty))) return { ok: false, message: 'En "lleva X paga Y", Y debe ser menor que X' };
  if (d.type === 'porcentaje_categoria' && !d.percent) return { ok: false, message: 'Indica el porcentaje' };
  if (d.type === 'envio_gratis_desde' && d.minSubtotal === '') return { ok: false, message: 'Indica el monto mínimo' };
  await db.insert(promotions).values({ name: d.name, badge: d.badge, type: d.type, categoryId: d.categoryId ? Number(d.categoryId) : null, percent: d.percent ? Number(d.percent) : null, buyQty: d.buyQty ? Number(d.buyQty) : null, payQty: d.payQty ? Number(d.payQty) : null, minSubtotalCents: d.minSubtotal !== '' && d.minSubtotal !== undefined ? Math.round(Number(d.minSubtotal) * 100) : null, endsAt: d.endsAt ? new Date(`${d.endsAt}T23:59:59-05:00`) : null });
  revalidatePath('/', 'layout');
  return { ok: true, message: 'Promoción creada y activa' };
}
export async function togglePromotion(id: number, active: boolean) { await requireAdmin(); await db.update(promotions).set({ active }).where(eq(promotions.id, id)); revalidatePath('/', 'layout'); }

// ---------- Ruleta ----------
export async function updatePrize(id: number, patch: { weight?: number; active?: boolean }) {
  await requireAdmin();
  const set: Partial<typeof roulettePrizes.$inferInsert> = {};
  if (patch.weight !== undefined && Number.isInteger(patch.weight) && patch.weight >= 0 && patch.weight <= 1000) set.weight = patch.weight;
  if (patch.active !== undefined) set.active = patch.active;
  if (Object.keys(set).length) await db.update(roulettePrizes).set(set).where(eq(roulettePrizes.id, id));
  revalidatePath('/admin/ruleta'); revalidatePath('/app');
}

// ---------- Reseñas ----------
export async function moderateReview(id: number, status: 'aprobada' | 'rechazada') { await requireAdmin(); await db.update(reviews).set({ status }).where(eq(reviews.id, id)); revalidatePath('/admin/resenas'); revalidatePath('/producto/[slug]', 'page'); }

export async function toggleProductActive(id: number, active: boolean) { await quickUpdateProduct(id, { active }); }
