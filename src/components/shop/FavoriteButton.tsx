'use client';
import { useOptimistic, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Heart } from 'lucide-react';
import { toggleFavorite } from '@/server/actions/customer';

export function FavoriteButton({ productId, initial = false, className = '' }: { productId: number; initial?: boolean; className?: string }) {
  const [fav, setFav] = useOptimistic(initial);
  const [, start] = useTransition();
  const router = useRouter();
  return (
    <button
      aria-label={fav ? 'Quitar de favoritos' : 'Agregar a favoritos'} aria-pressed={fav}
      onClick={() => start(async () => {
        setFav(!fav);
        const r = await toggleFavorite(productId);
        if (r === 'login') router.push(`/cuenta/ingresar?next=${encodeURIComponent(location.pathname)}`);
        else router.refresh();
      })}
      className={`grid h-10 w-10 place-items-center rounded-full bg-white/90 backdrop-blur transition hover:scale-105 ${className}`}>
      <Heart size={17} className={fav ? 'fill-clay text-clay' : 'text-espresso'} />
    </button>
  );
}
