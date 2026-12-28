import { asc, desc } from 'drizzle-orm';
import { ActiveToggle } from '@/components/admin/ActiveToggle';
import { PromotionForm } from '@/components/admin/PromotionForm';
import { db } from '@/db';
import { categories, promotions } from '@/db/schema';
import { soles } from '@/lib/money';
import { togglePromotion } from '@/server/actions/admin';

export const metadata = { title: 'Promociones' };
export default async function AdminPromotions() {
  const [rows, cats] = await Promise.all([db.select().from(promotions).orderBy(desc(promotions.createdAt)), db.select().from(categories).orderBy(asc(categories.sortOrder))]);
  const regla = (p: typeof rows[number]) => p.type === 'lleva_x_paga_y' ? `Lleva ${p.buyQty}, paga ${p.payQty}` : p.type === 'porcentaje_categoria' ? `${p.percent} % de descuento` : `Envío gratis desde ${soles(p.minSubtotalCents ?? 0)}`;
  return (
    <div className="space-y-8">
      <div><h1 className="text-5xl">Promociones</h1><p className="mt-1 text-sm text-taupe">Se aplican solas en el carrito y en el checkout. En cada producto se usa la promoción más conveniente para el cliente.</p></div>
      <PromotionForm categories={cats} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((p) => (
          <div key={p.id} className="card p-6">
            <div className="flex items-start justify-between"><span className="badge bg-clay text-white">{p.badge}</span><ActiveToggle active={p.active} onToggle={togglePromotion.bind(null, p.id)} /></div>
            <p className="mt-4 font-display text-3xl">{p.name}</p>
            <p className="mt-1 text-sm text-cocoa">{regla(p)} · {p.categoryId ? cats.find((c) => c.id === p.categoryId)?.name : 'Toda la tienda'}</p>
            <p className="mt-3 text-xs text-taupe">{p.endsAt ? `Hasta el ${p.endsAt.toLocaleDateString('es-PE')}` : 'Sin fecha de fin'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
