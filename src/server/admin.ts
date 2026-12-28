import 'server-only';
import { and, count, desc, eq, gte, lt, lte, sql, sum } from 'drizzle-orm';
import { db } from '@/db';
import { orderItems, orders, products, rouletteSpins, users } from '@/db/schema';

const DAY = 86400000;
const valid = sql`${orders.status} <> 'cancelado'`;

/** KPIs de los últimos N días comparados con el periodo anterior */
export async function getKpis(days = 30) {
  const now = new Date(), from = new Date(now.getTime() - days * DAY), prevFrom = new Date(now.getTime() - 2 * days * DAY);
  const agg = (a: Date, b: Date) => db.select({ revenue: sum(orders.totalCents).mapWith(Number), orders: count() }).from(orders).where(and(valid, gte(orders.createdAt, a), lt(orders.createdAt, b)));
  const [[cur], [prev], [newCustomers], [pending], [lowStock], [spins]] = await Promise.all([
    agg(from, now), agg(prevFrom, from),
    db.select({ n: count() }).from(users).where(and(eq(users.role, 'customer'), gte(users.createdAt, from))),
    db.select({ n: count() }).from(orders).where(eq(orders.paymentStatus, 'por_verificar')),
    db.select({ n: count() }).from(products).where(and(eq(products.active, true), lte(products.stock, 15))),
    db.select({ n: count() }).from(rouletteSpins),
  ]);
  const pct = (a: number, b: number) => (b ? Math.round(((a - b) / b) * 100) : 0);
  const revenue = cur?.revenue ?? 0, n = cur?.orders ?? 0, pRevenue = prev?.revenue ?? 0, pN = prev?.orders ?? 0;
  return {
    revenue, revenueDelta: pct(revenue, pRevenue), orders: n, ordersDelta: pct(n, pN),
    aov: n ? Math.round(revenue / n) : 0, aovDelta: pct(n ? revenue / n : 0, pN ? pRevenue / pN : 0),
    newCustomers: newCustomers?.n ?? 0, pendingPayments: pending?.n ?? 0, lowStock: lowStock?.n ?? 0, spins: spins?.n ?? 0,
  };
}

export async function getDailySales(days = 30) {
  const rows = await db.execute<{ day: string; revenue: number; orders: number }>(sql`
    select to_char(d, 'YYYY-MM-DD') as day, coalesce(sum(o.total_cents), 0)::int as revenue, count(o.id)::int as orders
    from generate_series((now() at time zone 'America/Lima')::date - ${days - 1}::int, (now() at time zone 'America/Lima')::date, interval '1 day') d
    left join orders o on (o.created_at at time zone 'America/Lima')::date = d::date and o.status <> 'cancelado'
    group by d order by d`);
  return rows.rows.map((r) => ({ day: r.day, revenue: Number(r.revenue) / 100, orders: Number(r.orders) }));
}

export async function getTopProducts(limit = 5) {
  return db.select({ id: products.id, name: products.name, image: products.image, units: sql<number>`sum(${orderItems.quantity})`.mapWith(Number), revenue: sql<number>`sum(${orderItems.lineTotalCents})`.mapWith(Number) })
    .from(orderItems).innerJoin(orders, eq(orders.id, orderItems.orderId)).innerJoin(products, eq(products.id, orderItems.productId))
    .where(and(valid, gte(orders.createdAt, new Date(Date.now() - 30 * DAY)))).groupBy(products.id).orderBy(desc(sql`sum(${orderItems.quantity})`)).limit(limit);
}

export async function getPaymentMix() {
  return db.select({ method: orders.paymentMethod, n: count(), revenue: sum(orders.totalCents).mapWith(Number) }).from(orders).where(and(valid, gte(orders.createdAt, new Date(Date.now() - 30 * DAY)))).groupBy(orders.paymentMethod).orderBy(desc(count()));
}

export const getLowStock = () => db.select({ id: products.id, name: products.name, stock: products.stock, image: products.image }).from(products).where(and(eq(products.active, true), lte(products.stock, 15))).orderBy(products.stock).limit(6);
export const getRecentOrders = (limit = 8) => db.select().from(orders).orderBy(desc(orders.createdAt)).limit(limit);
