/**
 * Carga datos iniciales: catálogo, promociones, cupones, premios de la ruleta, un administrador
 * y datos de demostración realistas (clientes, pedidos de los últimos 60 días y reseñas).
 * Uso: npm run db:seed   (borra los datos existentes y los vuelve a crear)
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { db } from './index';
import * as s from './schema';
import { CATEGORIES, PRODUCTS } from './data/catalog';
import { calculatePricing, type PricingPromotion } from '../lib/pricing';
import { LIMA_DISTRICTS, quoteShipping } from '../lib/shipping';

// Generador pseudoaleatorio con semilla: los datos de demo son siempre los mismos
let seed = 20261226;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = <T,>(a: readonly T[]): T => a[Math.floor(rnd() * a.length)]!;
const int = (min: number, max: number) => min + Math.floor(rnd() * (max - min + 1));

const NOMBRES = ['María Fernanda', 'Valeria', 'Camila', 'Lucía', 'Daniela', 'Andrea', 'Sofía', 'Alessandra', 'Ximena', 'Fiorella', 'Claudia', 'Gabriela', 'Milagros', 'Rosa', 'Mariana', 'Paola', 'Karen', 'Diana', 'Natalia', 'Carla', 'Luis', 'Diego', 'José', 'Renzo', 'Andrés'];
const APELLIDOS = ['Quispe', 'Flores', 'Rojas', 'García', 'Torres', 'Mendoza', 'Vargas', 'Chávez', 'Huamán', 'Castillo', 'Ramírez', 'Salazar', 'Paredes', 'Gutiérrez', 'Romero', 'Cárdenas', 'Valdivia', 'Arana', 'Benavides', 'Zevallos'];
const PROVINCIAS = [['Arequipa', 'Cayma'], ['La Libertad', 'Trujillo'], ['Cusco', 'Wanchaq'], ['Piura', 'Castilla'], ['Lambayeque', 'Chiclayo'], ['Puno', 'Juliaca'], ['Junín', 'Huancayo'], ['Ica', 'Ica']] as const;
const CALLES = ['Av. Larco', 'Av. Benavides', 'Calle Los Pinos', 'Jr. Las Begonias', 'Av. Javier Prado Este', 'Calle Schell', 'Av. Primavera', 'Jr. Huiracocha', 'Av. Brasil', 'Calle Las Orquídeas'];
const RESENAS: Record<number, { t: string; b: string }[]> = {
  5: [
    { t: 'Mi favorito absoluto', b: 'Llevo un mes usándolo y mi piel se ve mucho más luminosa. La textura es ligera y se absorbe rapidísimo.' },
    { t: 'Se nota la diferencia', b: 'Tenía la piel apagada y con manchitas del sol. Ahora me dicen que tengo la piel radiante. Ya voy por el segundo.' },
    { t: 'Calidad de marca de lujo', b: 'El empaque es precioso y el producto rinde muchísimo. Llegó a Surco al día siguiente, súper bien embalado.' },
    { t: 'Perfecto para mi piel grasa', b: 'Por fin un producto que no me deja brillo. Lo uso de día bajo el maquillaje y dura perfecto.' },
    { t: 'Lo recomiendo 100 %', b: 'Mi dermatóloga me recomendó estos activos y aquí los encontré a mejor precio. Excelente atención por WhatsApp.' },
  ],
  4: [
    { t: 'Muy bueno', b: 'Me gustó bastante, hidrata bien y no irrita. Le pongo 4 porque el envío a provincia demoró un día más.' },
    { t: 'Buen producto', b: 'Cumple lo que promete. Al principio sentí un poco de hormigueo, pero luego mi piel se acostumbró.' },
    { t: 'Repetiría', b: 'Textura agradable y aroma muy suave. Tardé unas semanas en ver resultados, pero valió la pena.' },
  ],
  3: [{ t: 'Está bien', b: 'Es un buen producto, aunque esperaba resultados más rápidos. Seguiré usándolo para ver cómo evoluciona.' }],
};

async function main() {
  console.log('🌱 Cargando datos de JELIZÉ...');
  await db.execute(sql`TRUNCATE users, sessions, categories, products, inventory_movements, promotions, coupons, coupon_redemptions, orders, order_items, reviews, favorites, skin_profiles, roulette_prizes, roulette_spins, newsletter_subscribers, complaints RESTART IDENTITY CASCADE`);

  // ---------- Catálogo ----------
  const cats = await db.insert(s.categories).values(CATEGORIES.map((c, i) => ({ ...c, sortOrder: i + 1 }))).returning();
  const catId = Object.fromEntries(cats.map((c) => [c.slug, c.id]));
  const prods = await db.insert(s.products).values(PRODUCTS.map((p) => ({
    slug: p.slug, sku: p.sku, name: p.name, tagline: p.tagline, description: p.description, categoryId: catId[p.category]!,
    priceCents: p.price, compareAtCents: p.compareAt ?? null, stock: p.stock, size: p.size,
    image: `/images/products/${p.slug}.jpg`, gallery: [`/images/products/${p.slug}.jpg`, `/images/textures/${p.texture}.jpg`],
    skinTypes: p.skinTypes, concerns: p.concerns, ingredients: p.ingredients, howToUse: p.howToUse,
    routineStep: p.step, timeOfUse: p.time, isBestseller: !!p.bestseller, isNew: !!p.isNew,
  }))).returning();

  // ---------- Promociones y cupones ----------
  const promos = await db.insert(s.promotions).values([
    { name: '3x2 en sérums', badge: '3x2', type: 'lleva_x_paga_y', categoryId: catId['serums'], buyQty: 3, payQty: 2 },
    { name: '15 % en protección solar', badge: '-15 %', type: 'porcentaje_categoria', categoryId: catId['proteccion-solar'], percent: 15 },
    { name: 'Envío gratis desde S/ 149', badge: 'Envío gratis', type: 'envio_gratis_desde', minSubtotalCents: 14900 },
  ]).returning();
  await db.insert(s.coupons).values([
    { code: 'BIENVENIDA10', description: '10 % en tu primera compra', type: 'porcentaje', value: 10, source: 'bienvenida', perUserLimit: 1 },
    { code: 'JELIZE20', description: '20 % en compras desde S/ 200', type: 'porcentaje', value: 20, minSubtotalCents: 20000, maxUses: 500 },
    { code: 'ENVIOGRATIS', description: 'Envío gratis desde S/ 79', type: 'envio_gratis', value: 0, minSubtotalCents: 7900 },
    { code: 'GLOW30', description: 'S/ 30 de descuento desde S/ 180', type: 'monto_fijo', value: 3000, minSubtotalCents: 18000, maxUses: 200 },
  ]);
  const prizes = await db.insert(s.roulettePrizes).values([
    { label: '10 % OFF', couponType: 'porcentaje', value: 10, weight: 30, color: '#2B211C', sortOrder: 1 },
    { label: 'Envío gratis', couponType: 'envio_gratis', value: 0, weight: 22, color: '#C08A72', sortOrder: 2 },
    { label: '15 % OFF', couponType: 'porcentaje', value: 15, weight: 18, color: '#2B211C', sortOrder: 3 },
    { label: 'S/ 20 OFF', couponType: 'monto_fijo', value: 2000, minSubtotalCents: 12000, weight: 12, color: '#C08A72', sortOrder: 4 },
    { label: '20 % OFF', couponType: 'porcentaje', value: 20, weight: 9, color: '#2B211C', sortOrder: 5 },
    { label: '25 % OFF', couponType: 'porcentaje', value: 25, weight: 5, color: '#C08A72', sortOrder: 6 },
    { label: 'S/ 50 OFF', couponType: 'monto_fijo', value: 5000, minSubtotalCents: 20000, weight: 3, color: '#2B211C', sortOrder: 7 },
    { label: '30 % OFF', couponType: 'porcentaje', value: 30, weight: 1, color: '#B8975A', sortOrder: 8 },
  ]).returning();

  // ---------- Usuarios ----------
  const adminHash = await bcrypt.hash('Jelize2026!', 10);
  const clienteHash = await bcrypt.hash('Cliente2026!', 10);
  await db.insert(s.users).values({ name: 'Administración JELIZÉ', email: 'admin@jelize.pe', passwordHash: adminHash, role: 'admin' });
  const now = Date.now(), DAY = 86400000;
  const clientes = await db.insert(s.users).values(Array.from({ length: 48 }, (_, i) => {
    const n = NOMBRES[i % NOMBRES.length]!, a = pick(APELLIDOS), a2 = pick(APELLIDOS);
    const user = i === 0 ? 'cliente' : `${n.split(' ')[0]!.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()}.${a.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()}${i}`;
    return { name: i === 0 ? 'Valeria Quispe Rojas' : `${n} ${a} ${a2}`, email: `${user}@${i === 0 ? 'jelize.pe' : pick(['gmail.com', 'hotmail.com', 'outlook.com'])}`, passwordHash: clienteHash,
      phone: `9${String(int(10000000, 99999999))}`, createdAt: new Date(now - int(1, 120) * DAY) };
  })).returning();

  // ---------- Pedidos de los últimos 60 días ----------
  const promoRules: PricingPromotion[] = promos.map((p) => ({ id: p.id, name: p.name, type: p.type, categoryId: p.categoryId, percent: p.percent, buyQty: p.buyQty, payQty: p.payQty, minSubtotalCents: p.minSubtotalCents }));
  const weightedProducts = prods.flatMap((p) => Array(p.isBestseller ? 5 : 2).fill(p) as typeof prods);
  const compras = new Map<string, Set<number>>();
  let code = 10000;
  for (let i = 0; i < 140; i++) {
    const daysAgo = Math.floor(Math.pow(rnd(), 1.4) * 60);
    const createdAt = new Date(now - daysAgo * DAY - int(0, 14) * 3600000);
    const user = rnd() < 0.82 ? pick(clientes) : null;
    const chosen = new Map<number, number>();
    for (let k = 0, n = int(1, 4); k < n; k++) { const p = pick(weightedProducts); chosen.set(p.id, (chosen.get(p.id) ?? 0) + (rnd() < 0.15 ? 2 : 1)); }
    const lines = [...chosen].map(([id, q]) => { const p = prods.find((x) => x.id === id)!; return { productId: id, categoryId: p.categoryId, name: p.name, unitPriceCents: p.priceCents, quantity: q }; });
    const enLima = rnd() < 0.72;
    const [dep, dist] = enLima ? ['Lima', pick(LIMA_DISTRICTS)] : pick(PROVINCIAS);
    const ship = quoteShipping(dep, dist);
    const r = calculatePricing({ lines, promotions: promoRules, baseShippingCents: ship.cents });
    const method = pick(['yape', 'yape', 'yape', 'tarjeta', 'tarjeta', 'plin', 'transferencia'] as const);
    const status = daysAgo > 6 ? (rnd() < 0.94 ? 'entregado' : 'cancelado') : daysAgo > 3 ? pick(['enviado', 'entregado'] as const) : pick(['pagado', 'preparando', 'enviado', 'pendiente_pago'] as const);
    const payStatus = status === 'pendiente_pago' ? (method === 'tarjeta' ? 'pendiente' : 'por_verificar') : status === 'cancelado' ? 'rechazado' : 'aprobado';
    const nombre = user?.name ?? `${pick(NOMBRES)} ${pick(APELLIDOS)}`;
    const [order] = await db.insert(s.orders).values({
      code: `JZ-${++code}`, accessToken: randomBytes(16).toString('hex'), userId: user?.id ?? null,
      email: user?.email ?? `invitado${i}@gmail.com`, name: nombre, phone: user?.phone ?? `9${int(10000000, 99999999)}`, dni: String(int(10000000, 79999999)),
      department: dep, district: dist, address: `${pick(CALLES)} ${int(100, 1500)}${rnd() < 0.4 ? `, dpto. ${int(101, 1204)}` : ''}`, shippingZone: ship.zone,
      status, paymentMethod: method, paymentStatus: payStatus, paymentRef: method === 'tarjeta' ? `CH-${randomBytes(4).toString('hex')}` : String(int(10000000, 99999999)),
      subtotalCents: r.subtotalCents, promoDiscountCents: r.promoDiscountCents, couponDiscountCents: 0, shippingCents: r.shippingCents, totalCents: r.totalCents,
      appliedPromotions: r.appliedPromotions, createdAt, updatedAt: createdAt,
    }).returning();
    await db.insert(s.orderItems).values(r.lines.map((l) => ({ orderId: order!.id, productId: l.productId, name: l.name, image: prods.find((p) => p.id === l.productId)!.image, unitPriceCents: l.unitPriceCents, quantity: l.quantity, lineTotalCents: l.lineTotalCents })));
    await db.insert(s.inventoryMovements).values(r.lines.map((l) => ({ productId: l.productId, delta: -l.quantity, reason: 'venta', orderId: order!.id, createdAt })));
    if (user && status === 'entregado') { const set = compras.get(user.id) ?? new Set(); r.lines.forEach((l) => set.add(l.productId)); compras.set(user.id, set); }
  }

  // ---------- Reseñas ----------
  const reviewRows: (typeof s.reviews.$inferInsert)[] = [];
  const usados = new Set<string>();
  for (const u of clientes) {
    for (const pid of compras.get(u.id) ?? []) {
      if (rnd() < 0.55 && !usados.has(`${u.id}-${pid}`)) {
        usados.add(`${u.id}-${pid}`);
        const rating = rnd() < 0.72 ? 5 : rnd() < 0.85 ? 4 : 3;
        const txt = pick(RESENAS[rating]!);
        reviewRows.push({ productId: pid, userId: u.id, rating, title: txt.t, body: txt.b, verified: true, createdAt: new Date(now - int(0, 40) * DAY) });
      }
    }
  }
  // Asegura reseñas en todos los productos
  for (const p of prods) {
    for (let k = 0; k < 2; k++) {
      const u = pick(clientes);
      if (usados.has(`${u.id}-${p.id}`)) continue;
      usados.add(`${u.id}-${p.id}`);
      const txt = pick(RESENAS[5]!);
      reviewRows.push({ productId: p.id, userId: u.id, rating: 5, title: txt.t, body: txt.b, verified: false, createdAt: new Date(now - int(0, 50) * DAY) });
    }
  }
  await db.insert(s.reviews).values(reviewRows);

  // ---------- Giros de la ruleta ----------
  for (const u of clientes.slice(5, 22)) {
    const prize = prizes[Math.min(prizes.length - 1, Math.floor(Math.pow(rnd(), 2.2) * prizes.length))]!;
    const [c] = await db.insert(s.coupons).values({ code: `JZ-${randomBytes(3).toString('hex').toUpperCase()}`, description: `Ruleta de la app: ${prize.label}`, type: prize.couponType, value: prize.value, minSubtotalCents: prize.minSubtotalCents, maxUses: 1, userId: u.id, source: 'ruleta', expiresAt: new Date(now + 15 * DAY) }).returning();
    await db.insert(s.rouletteSpins).values({ userId: u.id, prizeId: prize.id, couponId: c!.id, platform: pick(['android', 'ios']), createdAt: new Date(now - int(0, 20) * DAY) });
  }

  await db.insert(s.newsletter).values(['amigos@gmail.com', 'skin.lover@hotmail.com', 'rutina@outlook.com'].map((email) => ({ email })));
  await db.insert(s.favorites).values(prods.filter((p) => p.isBestseller).slice(0, 4).map((p) => ({ userId: clientes[0]!.id, productId: p.id })));

  console.log(`✅ ${prods.length} productos, ${clientes.length} clientes, 140 pedidos, ${reviewRows.length} reseñas y ${prizes.length} premios de ruleta`);
  console.log('   Admin:   admin@jelize.pe / Jelize2026!');
  console.log('   Cliente: cliente@jelize.pe / Cliente2026!');
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });
