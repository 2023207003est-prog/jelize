import Link from 'next/link';
import { Gift, Sparkles } from 'lucide-react';
import { OrderRow } from '@/components/account/OrderRow';
import { requireUser } from '@/lib/auth';
import { CONCERNS, SKIN_TYPES } from '@/lib/labels';
import { getMyCoupons, getMyOrders, getMySkinProfile, getMySpin } from '@/server/account';

export default async function AccountHome() {
  const user = await requireUser();
  const [orders, coupons, profile, spin] = await Promise.all([getMyOrders(user.id, 3), getMyCoupons(user.id), getMySkinProfile(user.id), getMySpin(user.id)]);
  return (
    <div className="space-y-8">
      <div className="grid gap-5 md:grid-cols-2">
        <div className="card p-7"><Sparkles className="text-clay" /><p className="mt-3 font-display text-3xl">Tu perfil de piel</p>
          {profile ? <p className="mt-2 text-cocoa">Piel <b>{SKIN_TYPES[profile.skinType as keyof typeof SKIN_TYPES]?.toLowerCase()}</b> · {CONCERNS[profile.concern as keyof typeof CONCERNS]}</p> : <p className="mt-2 text-cocoa">Aún no haces el quiz.</p>}
          <Link href="/quiz" className="btn-outline mt-5">{profile ? 'Ver mi rutina' : 'Hacer el quiz'}</Link></div>
        <div className="card bg-espresso p-7 text-ivory"><Gift className="text-clay" /><p className="mt-3 font-display text-3xl">Ruleta de la app</p>
          <p className="mt-2 text-ivory/70">{spin ? `Ya giraste la ruleta. Tienes ${coupons.length} cupón(es) activo(s).` : 'Tienes 1 giro disponible: gana hasta 30 % OFF.'}</p>
          <Link href={spin ? '/cuenta/cupones' : '/app'} className="btn-clay mt-5">{spin ? 'Ver mis cupones' : 'Girar ahora'}</Link></div>
      </div>
      <div><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-3xl">Últimos pedidos</h2><Link href="/cuenta/pedidos" className="text-sm font-semibold underline-offset-4 hover:underline">Ver todos</Link></div>
        <div className="space-y-3">{orders.length ? orders.map((o) => <OrderRow key={o.id} o={o} />) : <p className="text-taupe">Aún no tienes pedidos. <Link href="/tienda" className="underline">Ir a la tienda</Link></p>}</div></div>
    </div>
  );
}
