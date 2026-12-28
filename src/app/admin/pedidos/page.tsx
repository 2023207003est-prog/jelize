import Link from 'next/link';
import { and, desc, eq, ilike, or, type SQL } from 'drizzle-orm';
import { Download, Search } from 'lucide-react';
import { OrderBadge, PaymentBadge } from '@/components/admin/StatusBadge';
import { db } from '@/db';
import { orders } from '@/db/schema';
import { ORDER_STATUS, PAYMENT_METHOD } from '@/lib/labels';
import { soles } from '@/lib/money';

export const metadata = { title: 'Pedidos' };

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ estado?: string; pago?: string; q?: string }> }) {
  const sp = await searchParams;
  const where: SQL[] = [];
  if (sp.estado && sp.estado in ORDER_STATUS) where.push(eq(orders.status, sp.estado as keyof typeof ORDER_STATUS));
  if (sp.pago === 'por_verificar') where.push(eq(orders.paymentStatus, 'por_verificar'));
  if (sp.q) where.push(or(ilike(orders.code, `%${sp.q}%`), ilike(orders.name, `%${sp.q}%`), ilike(orders.email, `%${sp.q}%`))!);
  const rows = await db.select().from(orders).where(where.length ? and(...where) : undefined).orderBy(desc(orders.createdAt)).limit(200);
  const tabs = [['', 'Todos'], ...Object.entries(ORDER_STATUS)] as [string, string][];
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4"><h1 className="text-5xl">Pedidos</h1>
        <a href={`/admin/pedidos/export?${new URLSearchParams(sp as Record<string, string>)}`} className="btn-outline py-2.5"><Download size={16} /> Exportar CSV</a></div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {tabs.map(([k, l]) => <Link key={k} href={k ? `/admin/pedidos?estado=${k}` : '/admin/pedidos'} className={`rounded-full px-4 py-2 text-sm font-semibold ${(sp.estado ?? '') === k && !sp.pago ? 'bg-espresso text-ivory' : 'bg-white text-cocoa hover:bg-cream'}`}>{l}</Link>)}
        <Link href="/admin/pedidos?pago=por_verificar" className={`rounded-full px-4 py-2 text-sm font-semibold ${sp.pago ? 'bg-gold text-white' : 'bg-gold/15 text-[#7a5d23]'}`}>Pagos por verificar</Link>
        <form className="relative ml-auto"><Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-taupe" /><input name="q" defaultValue={sp.q} placeholder="Código, nombre o correo" className="input w-64 rounded-full py-2 pl-10 text-sm" /></form>
      </div>
      <div className="card mt-6 overflow-x-auto p-2">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-taupe"><tr>{['Pedido', 'Fecha', 'Cliente', 'Destino', 'Pago', 'Estado', 'Total'].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-sand">
            {rows.map((o) => (
              <tr key={o.id} className="hover:bg-cream/50">
                <td className="px-4 py-3"><Link href={`/admin/pedidos/${o.code}`} className="font-semibold hover:text-clay-dark">{o.code}</Link></td>
                <td className="px-4 py-3 text-taupe">{o.createdAt.toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Lima' })}</td>
                <td className="px-4 py-3">{o.name}<p className="text-xs text-taupe">{o.email}</p></td>
                <td className="px-4 py-3">{o.district}<p className="text-xs text-taupe">{o.department}</p></td>
                <td className="px-4 py-3"><span className="mr-2 text-xs font-semibold">{PAYMENT_METHOD[o.paymentMethod]}</span><PaymentBadge s={o.paymentStatus} /></td>
                <td className="px-4 py-3"><OrderBadge s={o.status} /></td>
                <td className="px-4 py-3 text-right font-semibold">{soles(o.totalCents)}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={7} className="px-4 py-10 text-center text-taupe">No hay pedidos con ese filtro</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
