import Image from 'next/image';
import Link from 'next/link';
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Gift, ShoppingCart, Users, Wallet } from 'lucide-react';
import { SalesChart } from '@/components/admin/SalesChart';
import { OrderBadge, PaymentBadge } from '@/components/admin/StatusBadge';
import { PAYMENT_METHOD } from '@/lib/labels';
import { soles } from '@/lib/money';
import { getDailySales, getKpis, getLowStock, getPaymentMix, getRecentOrders, getTopProducts } from '@/server/admin';

export const metadata = { title: 'Dashboard' };

export default async function Dashboard() {
  const [k, sales, top, mix, low, recent] = await Promise.all([getKpis(30), getDailySales(30), getTopProducts(5), getPaymentMix(), getLowStock(), getRecentOrders(7)]);
  const mixTotal = mix.reduce((s, m) => s + m.n, 0);
  return (
    <div className="space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Últimos 30 días</p><h1 className="mt-1 text-5xl">Dashboard</h1></div>
        {k.pendingPayments > 0 && <Link href="/admin/pedidos?pago=por_verificar" className="flex items-center gap-2 rounded-full bg-gold/20 px-4 py-2 text-sm font-semibold text-[#7a5d23]"><AlertTriangle size={16} /> {k.pendingPayments} pagos por verificar</Link>}
      </header>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icon={Wallet} label="Ventas" value={soles(k.revenue)} delta={k.revenueDelta} />
        <Kpi icon={ShoppingCart} label="Pedidos" value={String(k.orders)} delta={k.ordersDelta} />
        <Kpi icon={Wallet} label="Ticket promedio" value={soles(k.aov)} delta={k.aovDelta} />
        <Kpi icon={Users} label="Clientes nuevos" value={String(k.newCustomers)} sub={`${k.spins} giros de ruleta en total`} />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
        <section className="card p-6"><div className="mb-2 flex items-center justify-between"><h2 className="font-display text-2xl">Ventas por día</h2><span className="text-xs text-taupe">Sin pedidos cancelados · hora de Lima</span></div><SalesChart data={sales} /></section>
        <section className="card p-6">
          <h2 className="font-display text-2xl">Medios de pago</h2>
          <ul className="mt-5 space-y-4">{mix.map((m) => (
            <li key={m.method}><div className="flex justify-between text-sm"><span className="font-semibold">{PAYMENT_METHOD[m.method]}</span><span className="text-taupe">{m.n} pedidos · {soles(m.revenue)}</span></div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-clay" style={{ width: `${(m.n / mixTotal) * 100}%` }} /></div></li>
          ))}</ul>
          <div className="mt-6 rounded-2xl bg-cream p-4 text-sm"><p className="flex items-center gap-2 font-semibold"><Gift size={16} className="text-clay" /> Ruleta de la app</p><p className="mt-1 text-taupe">{k.spins} clientes ya giraron. <Link href="/admin/ruleta" className="font-semibold text-espresso underline">Ajustar premios</Link></p></div>
        </section>
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <section className="card p-6 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-display text-2xl">Pedidos recientes</h2><Link href="/admin/pedidos" className="text-sm font-semibold underline-offset-4 hover:underline">Ver todos</Link></div>
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-left text-xs uppercase tracking-wider text-taupe"><tr><th className="pb-3">Pedido</th><th className="pb-3">Cliente</th><th className="pb-3">Estado</th><th className="pb-3">Pago</th><th className="pb-3 text-right">Total</th></tr></thead>
            <tbody className="divide-y divide-sand">{recent.map((o) => (
              <tr key={o.id}><td className="py-3"><Link href={`/admin/pedidos/${o.code}`} className="font-semibold hover:text-clay-dark">{o.code}</Link><p className="text-xs text-taupe">{o.createdAt.toLocaleString('es-PE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Lima' })}</p></td>
                <td className="py-3">{o.name}<p className="text-xs text-taupe">{o.district}</p></td><td className="py-3"><OrderBadge s={o.status} /></td><td className="py-3"><PaymentBadge s={o.paymentStatus} /></td><td className="py-3 text-right font-semibold">{soles(o.totalCents)}</td></tr>
            ))}</tbody></table></div>
        </section>
        <div className="space-y-5">
          <section className="card p-6"><h2 className="font-display text-2xl">Más vendidos</h2>
            <ol className="mt-4 space-y-3">{top.map((p, i) => <li key={p.id} className="flex items-center gap-3 text-sm"><span className="w-4 font-display text-lg italic text-clay">{i + 1}</span><Image src={p.image} alt="" width={36} height={44} className="h-11 w-9 rounded-lg object-cover" /><span className="flex-1 leading-tight">{p.name}</span><span className="text-right"><b>{p.units}</b><span className="block text-xs text-taupe">{soles(p.revenue)}</span></span></li>)}</ol></section>
          <section className="card p-6"><h2 className="flex items-center gap-2 font-display text-2xl">Stock bajo <span className="rounded-full bg-danger/10 px-2 py-0.5 font-sans text-xs font-bold text-danger">{k.lowStock}</span></h2>
            <ul className="mt-4 space-y-2.5">{low.map((p) => <li key={p.id} className="flex items-center justify-between text-sm"><Link href={`/admin/productos/${p.id}`} className="hover:text-clay-dark">{p.name}</Link><span className={`font-bold ${p.stock <= 10 ? 'text-danger' : 'text-[#7a5d23]'}`}>{p.stock} u.</span></li>)}</ul></section>
        </div>
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, delta, sub }: { icon: typeof Wallet; label: string; value: string; delta?: number; sub?: string }) {
  const up = (delta ?? 0) >= 0;
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between"><span className="text-sm font-semibold text-taupe">{label}</span><span className="grid h-9 w-9 place-items-center rounded-xl bg-cream"><Icon size={17} className="text-clay-dark" /></span></div>
      <p className="mt-3 font-display text-4xl">{value}</p>
      {delta !== undefined ? <p className={`mt-1 flex items-center gap-1 text-xs font-semibold ${up ? 'text-success' : 'text-danger'}`}>{up ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{Math.abs(delta)} % vs. periodo anterior</p> : <p className="mt-1 text-xs text-taupe">{sub}</p>}
    </div>
  );
}
