import { desc, eq, ne } from 'drizzle-orm';
import { ActiveToggle } from '@/components/admin/ActiveToggle';
import { CouponForm } from '@/components/admin/CouponForm';
import { db } from '@/db';
import { coupons } from '@/db/schema';
import { soles } from '@/lib/money';
import { toggleCoupon } from '@/server/actions/admin';

export const metadata = { title: 'Cupones' };
const valor = (c: typeof coupons.$inferSelect) => (c.type === 'porcentaje' ? `${c.value} %` : c.type === 'monto_fijo' ? soles(c.value) : 'Envío gratis');

export default async function AdminCoupons() {
  const [general, ruleta] = await Promise.all([db.select().from(coupons).where(ne(coupons.source, 'ruleta')).orderBy(desc(coupons.createdAt)), db.select().from(coupons).where(eq(coupons.source, 'ruleta')).orderBy(desc(coupons.createdAt)).limit(30)]);
  return (
    <div className="space-y-8">
      <h1 className="text-5xl">Cupones</h1>
      <CouponForm />
      <section className="card overflow-x-auto p-2"><table className="w-full text-sm"><thead className="text-left text-xs uppercase tracking-wider text-taupe"><tr>{['Código', 'Descripción', 'Descuento', 'Mínimo', 'Usos', 'Vence', 'Activo'].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-sand">{general.map((c) => <tr key={c.id}><td className="px-4 py-3 font-mono font-bold">{c.code}</td><td className="px-4 py-3">{c.description}</td><td className="px-4 py-3 font-semibold">{valor(c)}</td><td className="px-4 py-3">{c.minSubtotalCents ? soles(c.minSubtotalCents) : '—'}</td><td className="px-4 py-3">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ''}</td><td className="px-4 py-3 text-taupe">{c.expiresAt?.toLocaleDateString('es-PE') ?? 'Sin fecha'}</td><td className="px-4 py-3"><ActiveToggle active={c.active} onToggle={toggleCoupon.bind(null, c.id)} /></td></tr>)}</tbody></table></section>
      <section><h2 className="mb-3 font-display text-3xl">Cupones ganados en la ruleta</h2>
        <div className="card overflow-x-auto p-2"><table className="w-full text-sm"><thead className="text-left text-xs uppercase tracking-wider text-taupe"><tr>{['Código', 'Premio', 'Usado', 'Vence'].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-sand">{ruleta.map((c) => <tr key={c.id}><td className="px-4 py-3 font-mono font-bold">{c.code}</td><td className="px-4 py-3">{c.description.replace('Ruleta de la app: ', '')}</td><td className="px-4 py-3">{c.usedCount ? 'Sí' : 'No'}</td><td className="px-4 py-3 text-taupe">{c.expiresAt?.toLocaleDateString('es-PE')}</td></tr>)}</tbody></table></div></section>
    </div>
  );
}
