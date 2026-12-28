import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BadgeCheck, Clock, Droplet, Leaf, RotateCcw, Sparkles, Truck } from 'lucide-react';
import { BuyBox } from '@/components/shop/BuyBox';
import { FavoriteButton } from '@/components/shop/FavoriteButton';
import { ProductCard } from '@/components/shop/ProductCard';
import { ProductGallery } from '@/components/shop/ProductGallery';
import { ReviewForm } from '@/components/shop/ReviewForm';
import { Stars } from '@/components/ui/Stars';
import { getCurrentUser } from '@/lib/auth';
import { CONCERNS, SKIN_TYPES } from '@/lib/labels';
import { soles } from '@/lib/money';
import { getActivePromotions, getProductBySlug, getProductReviews, getRelated, withPromoBadges } from '@/server/catalog';
import { getFavoriteIds } from '@/server/actions/customer';

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const data = await getProductBySlug((await params).slug);
  if (!data) return { title: 'Producto no encontrado' };
  const p = data.product;
  return { title: p.name, description: `${p.tagline}. ${p.description.slice(0, 120)}...`, openGraph: { images: [p.image], title: p.name }, alternates: { canonical: `/producto/${p.slug}` } };
}

export default async function ProductPage({ params }: { params: Params }) {
  const data = await getProductBySlug((await params).slug);
  if (!data) notFound();
  const { product: p, category, rating, reviewCount } = data;
  const [reviews, related, user, favs, promos] = await Promise.all([getProductReviews(p.id), getRelated(p.id, p.categoryId, p.routineStep).then(withPromoBadges), getCurrentUser(), getFavoriteIds(), getActivePromotions()]);
  const promo = promos.find((x) => x.categoryId === p.categoryId && x.type !== 'envio_gratis_desde');
  const off = p.compareAtCents ? Math.round((1 - p.priceCents / p.compareAtCents) * 100) : 0;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: reviews.filter((r) => r.rating === n).length }));
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, image: p.image, description: p.description, sku: p.sku, brand: { '@type': 'Brand', name: 'JELIZÉ' },
    aggregateRating: reviewCount ? { '@type': 'AggregateRating', ratingValue: rating, reviewCount } : undefined,
    offers: { '@type': 'Offer', priceCurrency: 'PEN', price: (p.priceCents / 100).toFixed(2), availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
  };

  return (
    <div className="container-x pt-8">
      <nav className="text-xs text-taupe" aria-label="Migas de pan"><Link href="/" className="hover:text-espresso">Inicio</Link> / <Link href={`/tienda?categoria=${category.slug}`} className="hover:text-espresso">{category.name}</Link> / <span className="text-cocoa">{p.name}</span></nav>
      <div className="mt-6 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <ProductGallery images={p.gallery.length ? p.gallery : [p.image]} name={p.name} />
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="flex flex-wrap items-center gap-2">
            {promo && <span className="badge bg-clay text-white">{promo.name}</span>}
            {off > 0 && <span className="badge bg-espresso text-ivory">Ahorra {off} %</span>}
            {p.isNew && <span className="badge bg-cream text-espresso">Nuevo</span>}
            {p.isBestseller && <span className="badge bg-cream text-espresso">Best seller</span>}
          </div>
          <h1 className="mt-4 text-5xl leading-[1.02] md:text-[56px]">{p.name}</h1>
          <p className="mt-3 text-lg text-cocoa">{p.tagline}</p>
          <a href="#resenas" className="mt-4 flex items-center gap-2 text-sm"><Stars value={rating} /><span className="font-semibold">{rating.toFixed(1)}</span><span className="text-taupe underline-offset-4 hover:underline">({reviewCount} reseñas)</span></a>
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{soles(p.priceCents)}</span>
            {off > 0 && <span className="text-lg text-taupe line-through">{soles(p.compareAtCents!)}</span>}
            <span className="text-sm text-taupe">· {p.size}</span>
          </div>
          <p className="mt-6 leading-relaxed text-cocoa">{p.description}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {p.skinTypes.map((t) => <span key={t} className="chip">Piel {SKIN_TYPES[t as keyof typeof SKIN_TYPES]?.toLowerCase()}</span>)}
            {p.concerns.slice(0, 3).map((c) => <span key={c} className="chip bg-cream">{CONCERNS[c as keyof typeof CONCERNS]}</span>)}
          </div>
          <div className="mt-8 flex items-center gap-3">
            <div className="flex-1"><BuyBox product={{ id: p.id, slug: p.slug, name: p.name, image: p.image, priceCents: p.priceCents, size: p.size, stock: p.stock }} /></div>
            <FavoriteButton productId={p.id} initial={favs.has(p.id)} className="h-[52px] w-[52px] border border-linen" />
          </div>
          <p className={`mt-3 text-sm font-semibold ${p.stock > 10 ? 'text-success' : p.stock > 0 ? 'text-clay-dark' : 'text-danger'}`}>{p.stock > 10 ? '● En stock, listo para enviar hoy' : p.stock > 0 ? `● ¡Solo quedan ${p.stock} unidades!` : '● Agotado temporalmente'}</p>
          <ul className="mt-6 grid gap-3 rounded-3xl bg-cream/70 p-5 text-sm text-cocoa sm:grid-cols-2">
            <li className="flex items-center gap-2.5"><Truck size={17} className="text-clay" /> Envío gratis desde S/ 149</li>
            <li className="flex items-center gap-2.5"><Clock size={17} className="text-clay" /> Lima en 24 a 48 horas</li>
            <li className="flex items-center gap-2.5"><RotateCcw size={17} className="text-clay" /> Cambios hasta 30 días</li>
            <li className="flex items-center gap-2.5"><Leaf size={17} className="text-clay" /> Vegano y cruelty free</li>
          </ul>
        </div>
      </div>

      <section className="mt-24 grid gap-6 md:grid-cols-3">
        <div className="card p-8 md:col-span-2">
          <p className="eyebrow">Ingredientes clave</p>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {p.ingredients.map((i) => <div key={i.name}><Droplet className="text-clay" size={22} /><p className="mt-3 font-display text-2xl leading-tight">{i.name}</p><p className="mt-1.5 text-sm text-taupe">{i.benefit}</p></div>)}
          </div>
        </div>
        <div className="card bg-espresso p-8 text-ivory">
          <p className="eyebrow text-clay">Modo de uso</p>
          <p className="mt-4 leading-relaxed text-ivory/85">{p.howToUse}</p>
          <p className="mt-6 flex items-center gap-2 text-sm font-semibold text-clay"><Sparkles size={16} /> Uso: {p.timeOfUse === 'am' ? 'por la mañana' : p.timeOfUse === 'pm' ? 'por la noche' : 'mañana y noche'}</p>
        </div>
      </section>

      <section id="resenas" className="mt-24 scroll-mt-28">
        <div className="grid gap-12 lg:grid-cols-[340px_1fr]">
          <div>
            <h2 className="text-4xl">Reseñas</h2>
            <div className="mt-5 flex items-center gap-4"><span className="font-display text-6xl">{rating.toFixed(1)}</span><div><Stars value={rating} size={18} /><p className="text-sm text-taupe">{reviewCount} reseñas</p></div></div>
            <div className="mt-6 space-y-2">{dist.map((d) => <div key={d.n} className="flex items-center gap-3 text-xs"><span className="w-3">{d.n}</span><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-gold" style={{ width: `${reviews.length ? (d.c / reviews.length) * 100 : 0}%` }} /></div><span className="w-5 text-right text-taupe">{d.c}</span></div>)}</div>
            <div className="mt-8">{user ? <ReviewForm productId={p.id} /> : <Link href={`/cuenta/ingresar?next=/producto/${p.slug}%23resenas`} className="btn-outline w-full">Inicia sesión para opinar</Link>}</div>
          </div>
          <ul className="divide-y divide-sand">
            {reviews.length === 0 && <li className="py-6 text-taupe">Sé la primera persona en opinar sobre este producto.</li>}
            {reviews.map((r) => (
              <li key={r.id} className="py-7 first:pt-0">
                <div className="flex flex-wrap items-center gap-3"><Stars value={r.rating} /><span className="text-sm font-semibold">{r.author.split(' ').slice(0, 2).join(' ')}</span>
                  {r.verified && <span className="flex items-center gap-1 text-xs font-semibold text-success"><BadgeCheck size={14} /> Compra verificada</span>}
                  <span className="ml-auto text-xs text-taupe">{r.createdAt.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })}</span></div>
                <p className="mt-3 font-display text-2xl">{r.title}</p>
                <p className="mt-1.5 leading-relaxed text-cocoa">{r.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-24">
          <p className="eyebrow">Completa tu rutina</p><h2 className="mt-3 text-4xl">Se combina perfecto con</h2>
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} favorite={favs.has(r.id)} />)}</div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
