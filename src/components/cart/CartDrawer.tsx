'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Sparkles, Truck, X } from 'lucide-react';
import { cartCount, useCart } from '@/store/cart';
import { soles } from '@/lib/money';
import { useQuote } from './useQuote';

export function CartDrawer() {
  const { items, open, setOpen, setQty, remove } = useCart();
  const { quote } = useQuote(open ? items : []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open, setOpen]);

  const subtotal = quote ? quote.subtotalCents - quote.promoDiscountCents : items.reduce((s, i) => s + i.priceCents * i.quantity, 0);
  const threshold = quote?.freeShippingThresholdCents ?? 14900;
  const falta = Math.max(0, threshold - subtotal);

  return (
    <div className={`fixed inset-0 z-[70] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-espresso/40 backdrop-blur-[2px] transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`} />
      <aside role="dialog" aria-label="Carrito" className={`absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-ivory shadow-2xl transition-transform duration-500 ease-[var(--ease-soft)] ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        <header className="flex items-center justify-between border-b border-sand px-6 py-5">
          <h2 className="font-display text-2xl">Tu carrito <span className="font-sans text-sm text-taupe">({cartCount(items)})</span></h2>
          <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-cream" aria-label="Cerrar carrito"><X size={20} /></button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <div className="rounded-full bg-cream p-6"><ShoppingBag className="text-clay" size={30} /></div>
            <p className="font-display text-2xl">Tu carrito está vacío</p>
            <p className="text-sm text-taupe">Descubre la rutina ideal para tu piel en menos de un minuto.</p>
            <div className="flex gap-3"><Link href="/tienda" onClick={() => setOpen(false)} className="btn-primary">Ver tienda</Link><Link href="/quiz" onClick={() => setOpen(false)} className="btn-outline">Hacer el quiz</Link></div>
          </div>
        ) : (
          <>
            <div className="border-b border-sand bg-cream/60 px-6 py-4">
              <p className="flex items-center gap-2 text-[13px] font-medium text-cocoa"><Truck size={16} className="text-clay" />
                {falta > 0 ? <>Te faltan <b className="text-espresso">{soles(falta)}</b> para el envío gratis</> : <><b className="text-success">¡Tienes envío gratis!</b></>}
              </p>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-clay transition-all duration-700" style={{ width: `${Math.min(100, (subtotal / threshold) * 100)}%` }} /></div>
            </div>
            <ul className="flex-1 divide-y divide-sand overflow-y-auto px-6">
              {items.map((i) => {
                const q = quote?.items.find((x) => x.productId === i.productId);
                return (
                  <li key={i.productId} className="flex gap-4 py-5">
                    <Link href={`/producto/${i.slug}`} onClick={() => setOpen(false)} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl bg-cream">
                      <Image src={i.image} alt={i.name} fill sizes="80px" className="object-cover" />
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <div className="flex justify-between gap-2">
                        <Link href={`/producto/${i.slug}`} onClick={() => setOpen(false)} className="text-sm font-semibold leading-snug hover:text-clay-dark">{i.name}</Link>
                        <button onClick={() => remove(i.productId)} className="h-fit text-taupe hover:text-danger" aria-label={`Quitar ${i.name}`}><X size={16} /></button>
                      </div>
                      <span className="text-xs text-taupe">{i.size}</span>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="flex items-center rounded-full border border-linen">
                          <button onClick={() => setQty(i.productId, i.quantity - 1)} className="p-2 hover:text-clay" aria-label="Restar"><Minus size={13} /></button>
                          <span className="w-6 text-center text-sm font-semibold">{i.quantity}</span>
                          <button onClick={() => setQty(i.productId, i.quantity + 1)} className="p-2 hover:text-clay" aria-label="Sumar"><Plus size={13} /></button>
                        </div>
                        <div className="text-right">
                          {q && q.discountCents > 0 && <span className="block text-xs text-taupe line-through">{soles(q.lineTotalCents)}</span>}
                          <span className="text-sm font-bold">{soles(q ? q.lineTotalCents - q.discountCents : i.priceCents * i.quantity)}</span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <footer className="space-y-3 border-t border-sand bg-white px-6 py-5">
              {quote?.appliedPromotions.filter((p) => !p.startsWith('Envío')).map((p) => (
                <p key={p} className="flex items-center gap-2 text-xs font-semibold text-success"><Sparkles size={14} /> Promoción aplicada: {p}</p>
              ))}
              {quote && quote.promoDiscountCents > 0 && <Row label="Ahorro en promociones" value={`– ${soles(quote.promoDiscountCents)}`} green />}
              <Row label="Subtotal" value={soles(subtotal)} bold />
              <p className="text-xs text-taupe">El envío y los cupones se calculan en el checkout.</p>
              <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary w-full">Finalizar compra</Link>
              <button onClick={() => setOpen(false)} className="w-full text-center text-sm font-medium text-cocoa underline-offset-4 hover:underline">Seguir comprando</button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}

function Row({ label, value, bold, green }: { label: string; value: string; bold?: boolean; green?: boolean }) {
  return <div className={`flex justify-between text-sm ${bold ? 'font-bold text-base' : ''} ${green ? 'text-success font-semibold' : ''}`}><span>{label}</span><span>{value}</span></div>;
}
