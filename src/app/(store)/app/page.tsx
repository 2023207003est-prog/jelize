import type { Metadata } from 'next';
import Image from 'next/image';
import { eq } from 'drizzle-orm';
import { Bell, Gift, Package, Zap } from 'lucide-react';
import { AppRoulette } from '@/components/shop/AppRoulette';
import { db } from '@/db';
import { coupons } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { getMySpin } from '@/server/account';
import { getActivePrizes } from '@/server/roulette';

export const metadata: Metadata = { title: 'App JELIZÉ: descarga y gira la ruleta', description: 'Instala la app de JELIZÉ en tu celular y gana hasta 30 % de descuento en la ruleta de bienvenida.' };

export default async function AppPage() {
  const [user, prizes] = await Promise.all([getCurrentUser(), getActivePrizes()]);
  const spin = user ? await getMySpin(user.id) : null;
  const won = spin ? (await db.select().from(coupons).where(eq(coupons.id, spin.couponId)).limit(1))[0] : null;
  return (
    <>
      <section className="container-x grid items-center gap-12 py-12 lg:grid-cols-2">
        <div>
          <span className="badge bg-clay text-white">Nuevo · App JELIZÉ</span>
          <h1 className="mt-5 text-5xl leading-[1.02] md:text-7xl">Tu skincare, <em className="text-clay">en tu bolsillo</em></h1>
          <p className="mt-5 max-w-lg text-lg text-cocoa">Instala la app en 5 segundos, sin pasar por la tienda de aplicaciones, y gira la ruleta de bienvenida. <b className="text-espresso">Todos ganan:</b> desde envío gratis hasta 30 % de descuento.</p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {[[Gift, 'Ruleta de bienvenida', 'Un giro por cliente'], [Zap, 'Ofertas flash', 'Solo para la app'], [Package, 'Tus pedidos', 'Seguimiento en tiempo real'], [Bell, 'Recordatorios', 'Para no saltarte tu rutina']].map(([I, t, d]) => { const Icon = I as typeof Gift; return (
              <li key={t as string} className="flex gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-cream"><Icon size={19} className="text-clay" /></span><span><b className="block text-sm">{t as string}</b><span className="text-sm text-taupe">{d as string}</span></span></li>); })}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-[340px]">
          <div className="relative aspect-[9/19] overflow-hidden rounded-[52px] border-[10px] border-espresso bg-ivory shadow-[0_40px_80px_rgba(43,33,28,0.3)]">
            <Image src="/images/lifestyle/glow.jpg" alt="" fill sizes="340px" className="object-cover opacity-90" />
            <div className="absolute inset-x-0 top-0 flex justify-center pt-3"><span className="h-6 w-28 rounded-full bg-espresso" /></div>
            <div className="absolute inset-x-4 bottom-6 rounded-3xl bg-white/90 p-5 text-center backdrop-blur"><p className="font-display text-2xl">¡Ganaste 20 % OFF!</p><p className="mt-1 font-mono text-sm font-bold tracking-widest text-clay-dark">JZ-7K2M9Q</p></div>
          </div>
        </div>
      </section>
      <section id="ruleta" className="scroll-mt-24 bg-espresso py-20 text-ivory">
        <div className="container-x">
          <AppRoulette prizes={prizes.map((p) => ({ id: p.id, label: p.label, color: p.color }))} loggedIn={!!user} soloApp={process.env.NEXT_PUBLIC_RULETA_SOLO_APP !== 'false'}
            won={won ? { code: won.code, description: won.description, expiresAt: won.expiresAt?.toISOString() ?? null, prizeIndex: prizes.findIndex((p) => p.id === spin!.prizeId) } : null} />
        </div>
      </section>
    </>
  );
}
