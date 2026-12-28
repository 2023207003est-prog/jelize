/**
 * Esquema de la base de datos de JELIZÉ (PostgreSQL + Drizzle ORM).
 * Convención: los montos se guardan en céntimos (enteros) para evitar errores de redondeo.
 */
import { relations, sql } from 'drizzle-orm';
import {
  boolean, check, index, integer, jsonb, pgEnum, pgTable, primaryKey, serial, text, timestamp, uniqueIndex, uuid, varchar,
} from 'drizzle-orm/pg-core';

// ---------- Enums ----------
export const userRole = pgEnum('user_role', ['customer', 'admin']);
export const routineStep = pgEnum('routine_step', ['limpieza', 'tonico', 'serum', 'hidratante', 'proteccion', 'mascarilla', 'ojos', 'labios', 'cuerpo', 'kit']);
export const timeOfUse = pgEnum('time_of_use', ['am', 'pm', 'ambos']);
export const orderStatus = pgEnum('order_status', ['pendiente_pago', 'pagado', 'preparando', 'enviado', 'entregado', 'cancelado']);
export const paymentMethod = pgEnum('payment_method', ['yape', 'plin', 'tarjeta', 'transferencia']);
export const paymentStatus = pgEnum('payment_status', ['pendiente', 'por_verificar', 'aprobado', 'rechazado']);
export const couponType = pgEnum('coupon_type', ['porcentaje', 'monto_fijo', 'envio_gratis']);
export const couponSource = pgEnum('coupon_source', ['admin', 'ruleta', 'bienvenida']);
export const promotionType = pgEnum('promotion_type', ['porcentaje_categoria', 'lleva_x_paga_y', 'envio_gratis_desde']);
export const reviewStatus = pgEnum('review_status', ['pendiente', 'aprobada', 'rechazada']);

const creado = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

// ---------- Usuarios y sesiones ----------
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 120 }).notNull(),
  email: varchar('email', { length: 160 }).notNull(),
  passwordHash: text('password_hash').notNull(),
  phone: varchar('phone', { length: 15 }),
  role: userRole('role').notNull().default('customer'),
  createdAt: creado(),
}, (t) => [uniqueIndex('users_email_uq').on(sql`lower(${t.email})`)]);

export const sessions = pgTable('sessions', {
  id: varchar('id', { length: 64 }).primaryKey(), // sha256 del token de la cookie
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: creado(),
}, (t) => [index('sessions_user_idx').on(t.userId)]);

// ---------- Catálogo ----------
export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: varchar('slug', { length: 80 }).notNull().unique(),
  name: varchar('name', { length: 80 }).notNull(),
  description: text('description'),
  sortOrder: integer('sort_order').notNull().default(0),
});

export type Ingredient = { name: string; benefit: string };

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  sku: varchar('sku', { length: 30 }).notNull().unique(),
  name: varchar('name', { length: 140 }).notNull(),
  tagline: varchar('tagline', { length: 200 }).notNull(),
  description: text('description').notNull(),
  categoryId: integer('category_id').notNull().references(() => categories.id),
  priceCents: integer('price_cents').notNull(),
  compareAtCents: integer('compare_at_cents'),
  stock: integer('stock').notNull().default(0),
  size: varchar('size', { length: 30 }).notNull(),
  image: text('image').notNull(),
  gallery: jsonb('gallery').$type<string[]>().notNull().default([]),
  skinTypes: text('skin_types').array().notNull().default(sql`'{}'::text[]`),
  concerns: text('concerns').array().notNull().default(sql`'{}'::text[]`),
  ingredients: jsonb('ingredients').$type<Ingredient[]>().notNull().default([]),
  howToUse: text('how_to_use').notNull(),
  routineStep: routineStep('routine_step').notNull(),
  timeOfUse: timeOfUse('time_of_use').notNull().default('ambos'),
  isBestseller: boolean('is_bestseller').notNull().default(false),
  isNew: boolean('is_new').notNull().default(false),
  active: boolean('active').notNull().default(true),
  createdAt: creado(),
}, (t) => [
  index('products_category_idx').on(t.categoryId),
  check('products_price_pos', sql`${t.priceCents} > 0`),
  check('products_stock_pos', sql`${t.stock} >= 0`),
]);

export const inventoryMovements = pgTable('inventory_movements', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  delta: integer('delta').notNull(),
  reason: varchar('reason', { length: 40 }).notNull(), // venta, ajuste, reposicion, cancelacion
  orderId: integer('order_id'),
  createdAt: creado(),
}, (t) => [index('inv_product_idx').on(t.productId)]);

// ---------- Promociones y cupones ----------
export const promotions = pgTable('promotions', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  badge: varchar('badge', { length: 30 }).notNull(),
  type: promotionType('type').notNull(),
  categoryId: integer('category_id').references(() => categories.id),
  percent: integer('percent'),
  buyQty: integer('buy_qty'),
  payQty: integer('pay_qty'),
  minSubtotalCents: integer('min_subtotal_cents'),
  active: boolean('active').notNull().default(true),
  startsAt: timestamp('starts_at', { withTimezone: true }),
  endsAt: timestamp('ends_at', { withTimezone: true }),
  createdAt: creado(),
});

export const coupons = pgTable('coupons', {
  id: serial('id').primaryKey(),
  code: varchar('code', { length: 30 }).notNull().unique(),
  description: varchar('description', { length: 160 }).notNull(),
  type: couponType('type').notNull(),
  value: integer('value').notNull().default(0), // % o céntimos según el tipo
  minSubtotalCents: integer('min_subtotal_cents').notNull().default(0),
  maxUses: integer('max_uses'),
  usedCount: integer('used_count').notNull().default(0),
  perUserLimit: integer('per_user_limit').notNull().default(1),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }), // cupón personal (ruleta)
  source: couponSource('source').notNull().default('admin'),
  active: boolean('active').notNull().default(true),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  createdAt: creado(),
});

export const couponRedemptions = pgTable('coupon_redemptions', {
  id: serial('id').primaryKey(),
  couponId: integer('coupon_id').notNull().references(() => coupons.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  email: varchar('email', { length: 160 }).notNull(),
  orderId: integer('order_id').notNull(),
  createdAt: creado(),
}, (t) => [index('redemptions_coupon_idx').on(t.couponId)]);

// ---------- Pedidos ----------
export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  code: varchar('code', { length: 20 }).notNull().unique(),
  accessToken: varchar('access_token', { length: 64 }).notNull(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),
  email: varchar('email', { length: 160 }).notNull(),
  name: varchar('name', { length: 120 }).notNull(),
  phone: varchar('phone', { length: 15 }).notNull(),
  dni: varchar('dni', { length: 12 }).notNull(),
  department: varchar('department', { length: 40 }).notNull(),
  district: varchar('district', { length: 80 }).notNull(),
  address: varchar('address', { length: 200 }).notNull(),
  reference: varchar('reference', { length: 200 }),
  shippingZone: varchar('shipping_zone', { length: 40 }).notNull(),
  status: orderStatus('status').notNull().default('pendiente_pago'),
  paymentMethod: paymentMethod('payment_method').notNull(),
  paymentStatus: paymentStatus('payment_status').notNull().default('pendiente'),
  paymentRef: varchar('payment_ref', { length: 40 }),
  subtotalCents: integer('subtotal_cents').notNull(),
  promoDiscountCents: integer('promo_discount_cents').notNull().default(0),
  couponDiscountCents: integer('coupon_discount_cents').notNull().default(0),
  shippingCents: integer('shipping_cents').notNull(),
  totalCents: integer('total_cents').notNull(),
  couponCode: varchar('coupon_code', { length: 30 }),
  appliedPromotions: jsonb('applied_promotions').$type<string[]>().notNull().default([]),
  notes: text('notes'),
  createdAt: creado(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('orders_user_idx').on(t.userId), index('orders_created_idx').on(t.createdAt), index('orders_status_idx').on(t.status)]);

export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  productId: integer('product_id').notNull().references(() => products.id),
  name: varchar('name', { length: 140 }).notNull(),
  image: text('image').notNull(),
  unitPriceCents: integer('unit_price_cents').notNull(),
  quantity: integer('quantity').notNull(),
  lineTotalCents: integer('line_total_cents').notNull(),
}, (t) => [index('items_order_idx').on(t.orderId), check('items_qty_pos', sql`${t.quantity} > 0`)]);

// ---------- Clientes: reseñas, favoritos, perfil de piel ----------
export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  rating: integer('rating').notNull(),
  title: varchar('title', { length: 100 }).notNull(),
  body: text('body').notNull(),
  verified: boolean('verified').notNull().default(false),
  status: reviewStatus('status').notNull().default('aprobada'),
  createdAt: creado(),
}, (t) => [
  uniqueIndex('reviews_user_product_uq').on(t.productId, t.userId),
  check('reviews_rating_range', sql`${t.rating} between 1 and 5`),
]);

export const favorites = pgTable('favorites', {
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  createdAt: creado(),
}, (t) => [primaryKey({ columns: [t.userId, t.productId] })]);

export const skinProfiles = pgTable('skin_profiles', {
  userId: uuid('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  skinType: varchar('skin_type', { length: 20 }).notNull(),
  concern: varchar('concern', { length: 30 }).notNull(),
  sensitivity: varchar('sensitivity', { length: 20 }).notNull(),
  ageRange: varchar('age_range', { length: 20 }).notNull(),
  routine: jsonb('routine').$type<{ am: number[]; pm: number[] }>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

// ---------- Ruleta de la app ----------
export const roulettePrizes = pgTable('roulette_prizes', {
  id: serial('id').primaryKey(),
  label: varchar('label', { length: 40 }).notNull(),
  couponType: couponType('coupon_type').notNull(),
  value: integer('value').notNull(),
  minSubtotalCents: integer('min_subtotal_cents').notNull().default(0),
  weight: integer('weight').notNull(), // probabilidad relativa
  color: varchar('color', { length: 9 }).notNull(),
  active: boolean('active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const rouletteSpins = pgTable('roulette_spins', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id').notNull().unique().references(() => users.id, { onDelete: 'cascade' }), // un giro por cliente
  prizeId: integer('prize_id').notNull().references(() => roulettePrizes.id),
  couponId: integer('coupon_id').notNull().references(() => coupons.id),
  platform: varchar('platform', { length: 20 }).notNull(),
  createdAt: creado(),
});

// ---------- Otros ----------
export const newsletter = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 160 }).notNull().unique(),
  createdAt: creado(),
});

/** Libro de Reclamaciones (obligatorio en Perú, Ley 29571) */
export const complaints = pgTable('complaints', {
  id: serial('id').primaryKey(),
  code: varchar('code', { length: 20 }).notNull().unique(),
  kind: varchar('kind', { length: 12 }).notNull(), // reclamo | queja
  name: varchar('name', { length: 120 }).notNull(),
  dni: varchar('dni', { length: 12 }).notNull(),
  email: varchar('email', { length: 160 }).notNull(),
  phone: varchar('phone', { length: 15 }).notNull(),
  orderCode: varchar('order_code', { length: 20 }),
  detail: text('detail').notNull(),
  request: text('request').notNull(),
  createdAt: creado(),
});

// ---------- Relaciones ----------
export const categoriesRelations = relations(categories, ({ many }) => ({ products: many(products) }));
export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  reviews: many(reviews),
}));
export const ordersRelations = relations(orders, ({ many, one }) => ({
  items: many(orderItems),
  user: one(users, { fields: [orders.userId], references: [users.id] }),
}));
export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product: one(products, { fields: [orderItems.productId], references: [products.id] }),
}));
export const reviewsRelations = relations(reviews, ({ one }) => ({
  product: one(products, { fields: [reviews.productId], references: [products.id] }),
  user: one(users, { fields: [reviews.userId], references: [users.id] }),
}));
export const usersRelations = relations(users, ({ many, one }) => ({
  orders: many(orders),
  reviews: many(reviews),
  skinProfile: one(skinProfiles),
}));

export type Product = typeof products.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type User = typeof users.$inferSelect;
export type Promotion = typeof promotions.$inferSelect;
export type Coupon = typeof coupons.$inferSelect;
export type RoulettePrize = typeof roulettePrizes.$inferSelect;
