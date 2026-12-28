import Image from 'next/image';
import Link from 'next/link';
import { Stars } from '@/components/ui/Stars';
import { soles } from '@/lib/money';
import { AddToCartButton } from './AddToCartButton';
import { FavoriteButton } from './FavoriteButton';

export type CardProduct = {
  id: number; slug: string; name: string; tagline: string; priceCents: number; compareAtCents: number | null; image: string; gallery: string[];
  size: string; stock: number; isBestseller: boolean; isNew: boolean; rating: number; reviewCount: number; promoBadge?: string | null;
};

export function ProductCard({ p, priority = false, favorite }: { p: CardProduct; priority?: boolean; favorite?: boolean }) {
  const off = p.compareAtCents && p.compareAtCents > p.priceCents ? Math.round((1 - p.priceCents / p.compareAtCents) * 100) : 0;
  const second = p.gallery[1];
  return (
    <article className="group relative flex flex-col">
      <Link href={`/producto/${p.slug}`} className="relative block aspect-[4/5] overflow-hidden rounded-[28px] bg-cream">
        <Image src={p.image} alt={p.name} fill priority={priority} sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw" className="object-cover transition duration-[900ms] ease-[var(--ease-soft)] group-hover:scale-[1.04]" />
        {second && <Image src={second} alt="" fill sizes="(min-width: 1280px) 25vw, 50vw" className="object-cover opacity-0 transition duration-700 group-hover:opacity-100" />}
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {p.stock <= 0 ? <span className="badge bg-taupe text-white">Agotado</span> : <>
            {p.promoBadge && <span className="badge bg-clay text-white">{p.promoBadge}</span>}
            {off > 0 && <span className="badge bg-espresso text-ivory">-{off} %</span>}
            {p.isNew && <span className="badge bg-white text-espresso">Nuevo</span>}
            {p.isBestseller && !p.isNew && <span className="badge bg-white/90 text-espresso">Best seller</span>}
          </>}
        </div>
        <div className="absolute bottom-3 right-3 translate-y-2 opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100 max-md:translate-y-0 max-md:opacity-100">
          <AddToCartButton product={p} />
        </div>
        {p.stock > 0 && p.stock <= 10 && <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-clay-dark">¡Solo quedan {p.stock}!</span>}
      </Link>
      <FavoriteButton productId={p.id} initial={favorite} className="absolute right-3 top-3" />
      <div className="mt-4 flex flex-1 flex-col px-1">
        <div className="flex items-center gap-2 text-xs text-taupe"><Stars value={p.rating} size={12} /><span>({p.reviewCount})</span></div>
        <Link href={`/producto/${p.slug}`} className="mt-1.5 font-display text-[21px] font-medium leading-tight hover:text-clay-dark">{p.name}</Link>
        <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-taupe">{p.tagline}</p>
        <div className="mt-auto flex items-baseline gap-2 pt-3">
          <span className="text-[15px] font-bold">{soles(p.priceCents)}</span>
          {off > 0 && <span className="text-sm text-taupe line-through">{soles(p.compareAtCents!)}</span>}
          <span className="ml-auto text-xs text-taupe">{p.size}</span>
        </div>
      </div>
    </article>
  );
}
