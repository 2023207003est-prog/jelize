import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { FacebookIcon, InstagramIcon, TikTokIcon } from '@/components/ui/SocialIcons';
import { Logo } from '@/components/ui/Logo';
import { NewsletterForm } from './NewsletterForm';

const COLS = [
  { t: 'Tienda', l: [['Todos los productos', '/tienda'], ['Sérums', '/tienda?categoria=serums'], ['Protección solar', '/tienda?categoria=proteccion-solar'], ['Kits y rutinas', '/tienda?categoria=kits'], ['Ofertas', '/tienda?ofertas=1']] },
  { t: 'JELIZÉ', l: [['Quiz de piel', '/quiz'], ['App y ruleta', '/app'], ['Mi cuenta', '/cuenta'], ['Seguimiento de pedido', '/cuenta/pedidos']] },
  { t: 'Ayuda', l: [['Envíos y entregas', '/ayuda#envios'], ['Cambios y devoluciones', '/ayuda#devoluciones'], ['Preguntas frecuentes', '/ayuda'], ['Términos y condiciones', '/terminos'], ['Política de privacidad', '/privacidad']] },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-espresso text-ivory/80">
      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-ivory/60">Skincare con activos de grado clínico, formulado para la piel y el clima del Perú. Dermatológicamente testeado, vegano y cruelty free.</p>
          <div className="mt-8"><p className="mb-3 font-display text-2xl text-ivory">Únete al círculo JELIZÉ</p><NewsletterForm /></div>
          <div className="mt-6 flex gap-3">
            {([[InstagramIcon, 'Instagram'], [TikTokIcon, 'TikTok'], [FacebookIcon, 'Facebook']] as const).map(([Icon, l]) => <a key={l} href="#" aria-label={l} className="grid h-10 w-10 place-items-center rounded-full border border-ivory/20 hover:border-clay hover:text-clay"><Icon /></a>)}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {COLS.map((c) => (
            <div key={c.t}><p className="mb-4 text-[11px] font-bold uppercase tracking-[0.24em] text-clay">{c.t}</p>
              <ul className="space-y-2.5 text-sm">{c.l.map(([l, h]) => <li key={l}><Link href={h!} className="hover:text-ivory">{l}</Link></li>)}</ul></div>
          ))}
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-x flex flex-col items-center justify-between gap-4 py-6 text-xs text-ivory/50 md:flex-row">
          <p>© {new Date().getFullYear()} JELIZÉ S.A.C. · RUC 20612345678 · Lima, Perú</p>
          <div className="flex flex-wrap items-center gap-2">
            {['Yape', 'Plin', 'Visa', 'Mastercard', 'AmEx'].map((m) => <span key={m} className="rounded-md border border-ivory/15 px-2 py-1 font-semibold text-ivory/70">{m}</span>)}
          </div>
          <Link href="/libro-de-reclamaciones" className="flex items-center gap-2 rounded-lg border border-ivory/20 px-3 py-2 font-semibold text-ivory/80 hover:border-clay"><BookOpen size={15} /> Libro de Reclamaciones</Link>
        </div>
      </div>
    </footer>
  );
}
