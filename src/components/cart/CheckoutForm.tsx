'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { CreditCard, Landmark, Lock, ShieldCheck, Sparkles, Tag } from 'lucide-react';
import { useCart } from '@/store/cart';
import { soles } from '@/lib/money';
import { placeOrder } from '@/server/actions/checkout';
import { useQuote } from './useQuote';

const METODOS = [
  { id: 'yape', label: 'Yape', desc: 'Escanea el QR desde tu app', color: '#742284' },
  { id: 'plin', label: 'Plin', desc: 'Interbank, BBVA, Scotiabank', color: '#00B2A9' },
  { id: 'tarjeta', label: 'Tarjeta', desc: 'Visa, Mastercard, AmEx', icon: CreditCard },
  { id: 'transferencia', label: 'Transferencia', desc: 'BCP o Interbank', icon: Landmark },
] as const;

type Props = { departments: string[]; limaDistricts: string[]; user: { name: string; email: string; phone: string } | null };

export function CheckoutForm({ departments, limaDistricts, user }: Props) {
  const { items, clear } = useCart();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [f, setF] = useState({ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '', dni: '', department: 'Lima', district: '', address: '', reference: '', notes: '', paymentMethod: 'yape', acceptTerms: false });
  const [cupon, setCupon] = useState(''); const [cuponAplicado, setCuponAplicado] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({}); const [msg, setMsg] = useState('');
  const [pending, start] = useTransition();
  useEffect(() => setMounted(true), []);
  const { quote, loading } = useQuote(items, { couponCode: cuponAplicado || undefined, department: f.department, district: f.district, email: f.email || undefined });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value, ...(k === 'department' ? { district: '' } : {}) }));
  const isLima = f.department === 'Lima' || f.department === 'Callao';

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setMsg(''); setErrors({});
    start(async () => {
      const r = await placeOrder({ ...f, couponCode: cuponAplicado || undefined, items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })) });
      if (r.ok) { clear(); router.push(`/pedido/${r.code}?t=${r.token}`); }
      else { setMsg(r.message); setErrors(r.errors ?? {}); document.getElementById(Object.keys(r.errors ?? {})[0] ?? 'resumen')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    });
  };

  if (!mounted) return <div className="mt-10 h-96 animate-pulse rounded-3xl bg-cream" />;
  if (!items.length) return (
    <div className="mt-10 rounded-[32px] bg-cream p-16 text-center"><p className="font-display text-3xl">Tu carrito está vacío</p><Link href="/tienda" className="btn-primary mt-6">Ir a la tienda</Link></div>
  );

  const Err = ({ k }: { k: string }) => (errors[k] ? <p className="mt-1 text-xs font-medium text-danger">{errors[k]}</p> : null);

  return (
    <form onSubmit={submit} noValidate className="mt-10 grid gap-10 lg:grid-cols-[1fr_440px]">
      <div className="space-y-8">
        {!user && <p className="rounded-2xl bg-cream px-5 py-4 text-sm text-cocoa">¿Ya tienes cuenta? <Link href="/cuenta/ingresar?next=/checkout" className="font-semibold text-espresso underline underline-offset-4">Inicia sesión</Link> para usar tus cupones de la ruleta y ver tus pedidos.</p>}
        <Section n="1" t="Tus datos">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="name">Nombre completo</label><input id="name" className="input" value={f.name} onChange={set('name')} autoComplete="name" /><Err k="name" /></div>
            <div><label className="label" htmlFor="email">Correo</label><input id="email" type="email" className="input" value={f.email} onChange={set('email')} autoComplete="email" /><Err k="email" /></div>
            <div><label className="label" htmlFor="phone">Celular</label><input id="phone" inputMode="numeric" maxLength={9} className="input" placeholder="9XXXXXXXX" value={f.phone} onChange={set('phone')} autoComplete="tel" /><Err k="phone" /></div>
            <div><label className="label" htmlFor="dni">DNI (para tu boleta)</label><input id="dni" inputMode="numeric" maxLength={8} className="input" value={f.dni} onChange={set('dni')} /><Err k="dni" /></div>
          </div>
        </Section>
        <Section n="2" t="Dirección de entrega">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="department">Departamento</label><select id="department" className="input" value={f.department} onChange={set('department')}>{departments.map((d) => <option key={d}>{d}</option>)}</select><Err k="department" /></div>
            <div><label className="label" htmlFor="district">{isLima ? 'Distrito' : 'Provincia y distrito'}</label>
              {isLima ? <select id="district" className="input" value={f.district} onChange={set('district')}><option value="">Elige tu distrito</option>{limaDistricts.map((d) => <option key={d}>{d}</option>)}</select>
                : <input id="district" className="input" placeholder="Ej.: Arequipa, Cayma" value={f.district} onChange={set('district')} />}<Err k="district" /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="address">Dirección</label><input id="address" className="input" placeholder="Av., calle o jirón, número, dpto." value={f.address} onChange={set('address')} autoComplete="street-address" /><Err k="address" /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="reference">Referencia (opcional)</label><input id="reference" className="input" placeholder="Frente al parque, casa blanca..." value={f.reference} onChange={set('reference')} /></div>
          </div>
          {quote && <p className="mt-4 rounded-2xl bg-cream/70 px-4 py-3 text-sm text-cocoa">🚚 {quote.shipping.label} · <b>{quote.shipping.eta}</b> · {quote.freeShipping ? <b className="text-success">Envío gratis</b> : soles(quote.shipping.cents)}</p>}
        </Section>
        <Section n="3" t="Método de pago">
          <div className="grid gap-3 sm:grid-cols-2">
            {METODOS.map((m) => (
              <label key={m.id} className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 bg-white p-4 transition ${f.paymentMethod === m.id ? 'border-espresso shadow-sm' : 'border-sand hover:border-linen'}`}>
                <input type="radio" name="pm" className="sr-only" checked={f.paymentMethod === m.id} onChange={() => setF((s) => ({ ...s, paymentMethod: m.id }))} />
                {'color' in m ? <span className="grid h-11 w-11 place-items-center rounded-xl text-sm font-black text-white" style={{ background: m.color }}>{m.label[0]}</span>
                  : <span className="grid h-11 w-11 place-items-center rounded-xl bg-cream"><m.icon size={20} /></span>}
                <span><span className="block font-semibold">{m.label}</span><span className="text-xs text-taupe">{m.desc}</span></span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs text-taupe">{f.paymentMethod === 'tarjeta' ? 'Modo demostración: el pago con tarjeta se aprueba automáticamente. Lista para conectar Culqi, Niubiz o Mercado Pago.' : 'Al confirmar verás el QR y los datos para pagar. Luego ingresa tu número de operación.'}</p>
        </Section>
        <div><label className="label" htmlFor="notes">Notas para tu pedido (opcional)</label><textarea id="notes" rows={2} className="input" value={f.notes} onChange={set('notes')} placeholder="¿Es un regalo? Cuéntanos" /></div>
      </div>

      <aside id="resumen" className="lg:sticky lg:top-28 lg:self-start">
        <div className="card p-6">
          <h2 className="font-display text-3xl">Resumen</h2>
          <ul className="mt-5 max-h-72 space-y-4 overflow-y-auto pr-1">
            {items.map((i) => { const q = quote?.items.find((x) => x.productId === i.productId); return (
              <li key={i.productId} className="flex items-center gap-3">
                <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-cream"><Image src={i.image} alt="" fill sizes="56px" className="object-cover" /><span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-espresso text-[10px] font-bold text-ivory">{i.quantity}</span></div>
                <span className="flex-1 text-sm font-medium leading-snug">{i.name}</span>
                <span className="text-right text-sm font-semibold">{q && q.discountCents > 0 && <s className="block text-xs font-normal text-taupe">{soles(q.lineTotalCents)}</s>}{soles(q ? q.lineTotalCents - q.discountCents : i.priceCents * i.quantity)}</span>
              </li>); })}
          </ul>
          <div className="mt-5 flex gap-2 border-t border-sand pt-5">
            <div className="relative flex-1"><Tag size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-taupe" /><input value={cupon} onChange={(e) => setCupon(e.target.value.toUpperCase())} placeholder="Código de cupón" className="input py-2.5 pl-10 text-sm uppercase" aria-label="Cupón" /></div>
            <button type="button" onClick={() => setCuponAplicado(cupon.trim())} className="btn-outline px-5 py-2.5">Aplicar</button>
          </div>
          {cuponAplicado && quote && (quote.couponApplied ? <p className="mt-2 text-xs font-semibold text-success">✓ Cupón {quote.couponCode} aplicado <button type="button" className="ml-2 text-taupe underline" onClick={() => { setCupon(''); setCuponAplicado(''); }}>Quitar</button></p> : <p className="mt-2 text-xs font-semibold text-danger">{quote.couponError}</p>)}
          {quote && (
            <dl className={`mt-5 space-y-2.5 text-sm transition ${loading ? 'opacity-60' : ''}`}>
              <Row l="Subtotal" v={soles(quote.subtotalCents)} />
              {quote.promoDiscountCents > 0 && <Row l={<span className="flex items-center gap-1"><Sparkles size={13} /> {quote.appliedPromotions.filter((p) => !p.startsWith('Envío')).join(' · ')}</span>} v={`– ${soles(quote.promoDiscountCents)}`} green />}
              {quote.couponDiscountCents > 0 && <Row l={`Cupón ${quote.couponCode}`} v={`– ${soles(quote.couponDiscountCents)}`} green />}
              <Row l="Envío" v={quote.freeShipping ? 'Gratis' : f.district || !isLima ? soles(quote.shippingCents) : 'Elige tu distrito'} green={quote.freeShipping} />
              <div className="flex items-baseline justify-between border-t border-sand pt-4"><dt className="font-semibold">Total</dt><dd className="text-2xl font-bold">{soles(quote.totalCents)}</dd></div>
            </dl>
          )}
          {quote?.issues.map((x) => <p key={x} className="mt-3 rounded-xl bg-danger/10 p-3 text-xs font-semibold text-danger">{x}</p>)}
          <label className="mt-5 flex items-start gap-2.5 text-xs text-cocoa"><input type="checkbox" checked={f.acceptTerms} onChange={set('acceptTerms')} className="mt-0.5 accent-espresso" />Acepto los <Link href="/terminos" className="underline">términos y condiciones</Link> y la <Link href="/privacidad" className="underline">política de privacidad</Link>.</label>
          <Err k="acceptTerms" />
          {msg && <p role="alert" className="mt-3 rounded-xl bg-danger/10 p-3 text-sm font-semibold text-danger">{msg}</p>}
          <button disabled={pending || !quote || loading} className="btn-primary mt-5 w-full py-4 text-base"><Lock size={16} /> {pending ? 'Procesando...' : `Confirmar pedido${quote ? ` · ${soles(quote.totalCents)}` : ''}`}</button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-taupe"><ShieldCheck size={14} /> Tus datos viajan cifrados con HTTPS</p>
        </div>
      </aside>
    </form>
  );
}

function Section({ n, t, children }: { n: string; t: string; children: React.ReactNode }) {
  return <section className="card p-6 md:p-8"><h2 className="mb-6 flex items-center gap-3 font-display text-3xl"><span className="grid h-9 w-9 place-items-center rounded-full bg-espresso font-sans text-sm font-bold text-ivory">{n}</span>{t}</h2>{children}</section>;
}
function Row({ l, v, green }: { l: React.ReactNode; v: string; green?: boolean }) {
  return <div className={`flex justify-between gap-4 ${green ? 'font-semibold text-success' : 'text-cocoa'}`}><dt>{l}</dt><dd className="shrink-0">{v}</dd></div>;
}
