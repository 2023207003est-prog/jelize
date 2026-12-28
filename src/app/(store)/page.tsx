import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Droplets, Leaf, ShieldCheck, Smartphone, Sparkles, Truck } from 'lucide-react';
import { ProductCard } from '@/components/shop/ProductCard';
import { Stars } from '@/components/ui/Stars';
import { Wheel } from '@/components/shop/Wheel';
import { db } from '@/db';
import { roulettePrizes } from '@/db/schema';
import { getBestsellers, getFeaturedReviews, withPromoBadges } from '@/server/catalog';
import { getFavoriteIds } from '@/server/actions/customer';
import { asc, eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

const PASOS = [
  { n: '01', t: 'Limpiar', d: 'Geles, espumas y aceites que respetan tu barrera.', img: '/images/products/gel-limpiador-centella.jpg', href: '/tienda?categoria=limpiadores' },
  { n: '02', t: 'Tratar', d: 'Sérums con vitamina C, niacinamida y retinol.', img: '/images/textures/serums.jpg', href: '/tienda?categoria=serums' },
  { n: '03', t: 'Hidratar', d: 'Cremas y geles para cada tipo de piel.', img: '/images/products/crema-ceramidas.jpg', href: '/tienda?categoria=hidratantes' },
  { n: '04', t: 'Proteger', d: 'SPF 50+ invisible, pensado para el sol de Perú.', img: '/images/products/protector-fluido-spf50.jpg', href: '/tienda?categoria=proteccion-solar' },
];
const ACTIVOS = [
  { t: 'Vitamina C', d: 'Ilumina, unifica el tono y protege del daño solar.', img: '/images/textures/aceite.jpg', q: 'vitamina c' },
  { t: 'Niacinamida', d: 'Afina poros, regula el brillo y calma imperfecciones.', img: '/images/textures/gel.jpg', q: 'niacinamida' },
  { t: 'Ácido hialurónico', d: 'Hidratación que rellena y da elasticidad.', img: '/images/textures/pipeta.jpg', q: 'hialurónico' },
  { t: 'Retinol', d: 'El activo antiedad más estudiado: renueva y reafirma.', img: '/images/textures/oro.jpg', q: 'retinol' },
];

export default async function HomePage() {
  const [best, reviews, favs, prizes] = await Promise.all([
    getBestsellers(8).then(withPromoBadges), getFeaturedReviews(3), getFavoriteIds(),
    db.select().from(roulettePrizes).where(eq(roulettePrizes.active, true)).orderBy(asc(roulettePrizes.sortOrder)),
  ]);

  return (
    <>
      {/* HERO */}
      <section className="container-x grid items-center gap-10 pb-16 pt-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pt-12">
        <div className="animate-fade-up">
          <p className="eyebrow">Skincare de grado clínico · Hecho para Perú</p>
          <h1 className="mt-5 text-[52px] font-normal leading-[0.98] text-espresso sm:text-[68px] xl:text-[84px]">
            Ciencia que se siente.<br /><em className="text-clay">Piel que se nota.</em>
          </h1>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-cocoa">Activos concentrados, texturas sensoriales y resultados visibles en 4 semanas. Encuentra tu rutina ideal en menos de un minuto.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/quiz" className="btn-primary px-8">Descubre tu rutina <ArrowRight size={17} /></Link>
            <Link href="/tienda" className="btn-outline px-8">Comprar ahora</Link>
          </div>
          <div className="mt-10 flex items-center gap-4">
            <div className="flex -space-x-3">
              {['sonrisa', 'golden', 'crema-piel', 'rosa-sonrisa'].map((f) => <Image key={f} src={`/images/lifestyle/${f}.jpg`} alt="" width={44} height={44} className="h-11 w-11 rounded-full border-2 border-ivory object-cover" />)}
            </div>
            <div className="text-sm"><Stars value={4.9} /><p className="mt-0.5 text-cocoa"><b className="text-espresso">+12 000 clientas</b> felices en todo el Perú</p></div>
          </div>
        </div>
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[40px] lg:aspect-[5/6]">
            <Image src="/images/lifestyle/hero.jpg" alt="Mujer aplicando sérum facial con gotero" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <Link href="/producto/serum-vitamina-c" className="absolute -left-4 bottom-10 flex w-[270px] items-center gap-3 rounded-3xl bg-white/95 p-3 pr-5 shadow-[0_20px_50px_rgba(43,33,28,0.18)] backdrop-blur transition hover:-translate-y-1 sm:-left-10">
            <Image src="/images/products/serum-vitamina-c.jpg" alt="" width={64} height={80} className="h-20 w-16 rounded-2xl object-cover" />
            <div><p className="text-[11px] font-bold uppercase tracking-widest text-clay">Best seller</p><p className="font-display text-lg leading-tight">Sérum Vitamina C 15 %</p><Stars value={4.9} size={11} /></div>
          </Link>
          <div className="absolute right-5 top-5 rounded-full bg-espresso px-4 py-2 text-xs font-bold text-ivory">3x2 en sérums</div>
        </div>
      </section>

      {/* CONFIANZA */}
      <section className="border-y border-sand bg-cream/50">
        <div className="container-x grid grid-cols-2 gap-6 py-7 md:grid-cols-4">
          {[[ShieldCheck, 'Dermatológicamente testeado'], [Leaf, 'Vegano y cruelty free'], [Truck, 'Envíos a todo el Perú'], [Droplets, 'Activos de grado clínico']].map(([I, t]) => {
            const Icon = I as typeof Leaf;
            return <div key={t as string} className="flex items-center justify-center gap-3 text-center text-[13px] font-semibold text-cocoa"><Icon size={20} className="shrink-0 text-clay" />{t as string}</div>;
          })}
        </div>
      </section>

      {/* RUTINA POR PASOS */}
      <section className="container-x py-24">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div><p className="eyebrow">Tu ritual en 4 pasos</p><h2 className="mt-3 text-5xl">Una rutina simple, <em className="text-clay">resultados reales</em></h2></div>
          <Link href="/quiz" className="link-underline text-sm font-semibold">¿No sabes por dónde empezar? Haz el quiz →</Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PASOS.map((p) => (
            <Link key={p.n} href={p.href} className="group relative aspect-[3/4] overflow-hidden rounded-[32px]">
              <Image src={p.img} alt={p.t} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition duration-[1200ms] group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-ivory">
                <span className="font-display text-lg italic text-clay">{p.n}</span>
                <h3 className="text-4xl">{p.t}</h3>
                <p className="mt-1.5 text-sm text-ivory/80">{p.d}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest">Ver productos <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* MÁS VENDIDOS */}
      <section className="bg-cream/60 py-24">
        <div className="container-x">
          <div className="mb-12 text-center"><p className="eyebrow">Los favoritos de la comunidad</p><h2 className="mt-3 text-5xl">Más vendidos</h2></div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 xl:grid-cols-4">
            {best.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 4} favorite={favs.has(p.id)} />)}
          </div>
          <div className="mt-14 text-center"><Link href="/tienda" className="btn-outline px-10">Ver todos los productos</Link></div>
        </div>
      </section>

      {/* PROMOS */}
      <section className="container-x grid gap-5 py-24 md:grid-cols-2">
        <Link href="/tienda?categoria=serums" className="group relative flex min-h-[420px] items-end overflow-hidden rounded-[36px] p-10">
          <Image src="/images/lifestyle/estante.jpg" alt="" fill sizes="50vw" className="object-cover transition duration-[1200ms] group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 to-transparent" />
          <div className="relative text-ivory"><span className="badge bg-clay text-white">Promoción</span><h3 className="mt-3 text-6xl">3x2 en sérums</h3><p className="mt-2 text-ivory/80">Combina 3 sérums y el de menor precio es gratis.</p><span className="btn-light mt-6">Armar mi trío</span></div>
        </Link>
        <Link href="/tienda?categoria=kits" className="group relative flex min-h-[420px] items-end overflow-hidden rounded-[36px] p-10">
          <Image src="/images/products/set-oro-antiedad.jpg" alt="" fill sizes="50vw" className="object-cover transition duration-[1200ms] group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 to-transparent" />
          <div className="relative text-ivory"><span className="badge bg-gold text-white">Hasta 22 % de ahorro</span><h3 className="mt-3 text-6xl">Kits y rutinas</h3><p className="mt-2 text-ivory/80">Rutinas completas de día, de noche y antiedad, con neceser de regalo.</p><span className="btn-light mt-6">Ver kits</span></div>
        </Link>
      </section>

      {/* QUIZ */}
      <section className="bg-espresso text-ivory">
        <div className="container-x grid items-center gap-12 py-20 lg:grid-cols-2">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[36px]"><Image src="/images/lifestyle/golden.jpg" alt="Mujer con piel luminosa al atardecer" fill sizes="50vw" className="object-cover" /></div>
          <div>
            <p className="eyebrow text-clay">Quiz de piel · 60 segundos</p>
            <h2 className="mt-4 text-5xl leading-tight md:text-6xl">Tu piel es única.<br /><em className="text-clay">Tu rutina también.</em></h2>
            <p className="mt-5 max-w-lg text-ivory/70">Responde 4 preguntas sobre tu tipo de piel, tu preocupación principal y tu sensibilidad. Te armamos una rutina de mañana y de noche con los productos exactos que necesitas.</p>
            <ol className="mt-8 grid gap-3 sm:grid-cols-3">{['Responde 4 preguntas', 'Recibe tu rutina AM y PM', 'Agrégala con un clic'].map((t, i) => <li key={t} className="rounded-2xl border border-ivory/15 p-4 text-sm"><span className="font-display text-2xl italic text-clay">0{i + 1}</span><p className="mt-1">{t}</p></li>)}</ol>
            <Link href="/quiz" className="btn-clay mt-9 px-9">Empezar el quiz <Sparkles size={17} /></Link>
          </div>
        </div>
      </section>

      {/* ACTIVOS */}
      <section className="container-x py-24">
        <div className="mb-12 max-w-2xl"><p className="eyebrow">Ingredientes que funcionan</p><h2 className="mt-3 text-5xl">Activos con respaldo científico, <em className="text-clay">en la dosis correcta</em></h2></div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ACTIVOS.map((a) => (
            <Link key={a.t} href={`/tienda?q=${encodeURIComponent(a.q)}`} className="group card overflow-hidden p-0 transition hover:-translate-y-1 hover:shadow-xl">
              <div className="relative aspect-square overflow-hidden"><Image src={a.img} alt="" fill sizes="25vw" className="object-cover transition duration-700 group-hover:scale-105" /></div>
              <div className="p-6"><h3 className="text-3xl">{a.t}</h3><p className="mt-2 text-sm text-taupe">{a.d}</p><span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-clay-dark">Ver productos <ArrowRight size={13} /></span></div>
            </Link>
          ))}
        </div>
      </section>

      {/* APP + RULETA */}
      <section className="container-x">
        <div className="relative overflow-hidden rounded-[44px] bg-gradient-to-br from-cream via-sand to-linen px-8 py-16 md:px-16">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <span className="badge bg-espresso text-ivory"><Smartphone size={12} className="mr-1.5" /> Exclusivo de la app</span>
              <h2 className="mt-5 text-5xl leading-tight md:text-6xl">Descarga la app y <em className="text-clay">gira la ruleta</em></h2>
              <p className="mt-5 max-w-md text-cocoa">Instala JELIZÉ en tu celular en 5 segundos y gana un cupón de bienvenida: desde envío gratis hasta <b className="text-espresso">30 % de descuento</b> en tu compra. Un giro por cliente, ¡todos ganan!</p>
              <ul className="mt-6 space-y-2 text-sm text-cocoa">{['Sin pasar por Play Store ni App Store', 'Ofertas flash solo para la app', 'Seguimiento de pedidos en tiempo real'].map((t) => <li key={t} className="flex items-center gap-2"><Sparkles size={15} className="text-clay" />{t}</li>)}</ul>
              <Link href="/app" className="btn-primary mt-9 px-9">Quiero mi descuento <ArrowRight size={17} /></Link>
            </div>
            <div className="flex justify-center"><Wheel prizes={prizes} rotation={-12} size={400} /></div>
          </div>
        </div>
      </section>

      {/* RESEÑAS */}
      <section className="container-x py-24">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div><p className="eyebrow">Opiniones verificadas</p><h2 className="mt-3 text-5xl">Lo que dicen de nosotras</h2></div>
          <div className="flex items-center gap-4"><span className="font-display text-6xl">4.8</span><div><Stars value={4.8} size={18} /><p className="text-sm text-taupe">Promedio de reseñas verificadas</p></div></div>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {reviews.map((r) => (
            <figure key={r.id} className="card flex flex-col p-7">
              <Stars value={r.rating} />
              <blockquote className="mt-4 flex-1"><p className="font-display text-2xl leading-snug">“{r.title}”</p><p className="mt-3 text-sm leading-relaxed text-cocoa">{r.body}</p></blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-sand pt-5">
                <Image src={r.image} alt="" width={44} height={44} className="h-11 w-11 rounded-xl object-cover" />
                <div className="text-sm"><p className="font-semibold">{r.author.split(' ').slice(0, 2).join(' ')}</p><Link href={`/producto/${r.slug}`} className="text-taupe hover:text-clay-dark">{r.product}</Link></div>
                <span className="ml-auto text-[10px] font-bold uppercase tracking-widest text-success">✓ Compra verificada</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* GALERÍA */}
      <section className="container-x">
        <div className="mb-8 text-center"><p className="eyebrow">@jelize.pe</p><h2 className="mt-3 text-4xl">Tu glow, nuestra inspiración</h2></div>
        <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
          {['glow', 'crema-piel', 'manos', 'perfil', 'sonrisa', 'mascarilla'].map((f) => (
            <div key={f} className="relative aspect-square overflow-hidden rounded-3xl"><Image src={`/images/lifestyle/${f}.jpg`} alt="" fill sizes="17vw" className="object-cover transition duration-700 hover:scale-110" /></div>
          ))}
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'JELIZÉ', url: process.env.NEXT_PUBLIC_SITE_URL, logo: '/icons/icon-512.png', address: { '@type': 'PostalAddress', addressLocality: 'Lima', addressCountry: 'PE' } }) }} />
    </>
  );
}
