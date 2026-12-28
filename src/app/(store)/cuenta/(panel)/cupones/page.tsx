import Link from 'next/link';
import { Ticket } from 'lucide-react';
import { requireUser } from '@/lib/auth';
import { soles } from '@/lib/money';
import { getMyCoupons } from '@/server/account';

export const metadata = { title: 'Mis cupones' };
export default async function MyCoupons() {
  const user = await requireUser('/cuenta/cupones');
  const coupons = await getMyCoupons(user.id);
  return (
    <div>
      <h2 className="mb-6 font-display text-3xl">Mis cupones</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {coupons.map((c) => (
          <div key={c.id} className="relative overflow-hidden rounded-3xl border-2 border-dashed border-clay/50 bg-white p-6">
            <Ticket className="text-clay" /><p className="mt-2 font-display text-3xl">{c.type === 'porcentaje' ? `${c.value} % OFF` : c.type === 'monto_fijo' ? `${soles(c.value)} OFF` : 'Envío gratis'}</p>
            <p className="text-sm text-taupe">{c.description}{c.minSubtotalCents ? ` · Compra mínima ${soles(c.minSubtotalCents)}` : ''}</p>
            <p className="mt-4 inline-block rounded-xl bg-cream px-4 py-2 font-mono text-lg font-bold tracking-widest">{c.code}</p>
            {c.expiresAt && <p className="mt-2 text-xs text-taupe">Vence el {c.expiresAt.toLocaleDateString('es-PE', { day: 'numeric', month: 'long' })}</p>}
          </div>
        ))}
        {!coupons.length && <p className="text-taupe">No tienes cupones activos. <Link href="/app" className="underline">Gira la ruleta de la app</Link> y gana uno.</p>}
      </div>
    </div>
  );
}
