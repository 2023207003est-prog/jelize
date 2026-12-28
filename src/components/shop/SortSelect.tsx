'use client';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export function SortSelect({ value }: { value: string }) {
  const router = useRouter(), path = usePathname(), params = useSearchParams();
  return (
    <label className="flex items-center gap-2 text-sm text-cocoa">Ordenar por
      <select value={value} onChange={(e) => { const p = new URLSearchParams(params); if (e.target.value) p.set('orden', e.target.value); else p.delete('orden'); router.push(`${path}?${p}`); }}
        className="rounded-full border border-linen bg-white px-4 py-2 text-sm font-semibold text-espresso outline-none focus:border-clay">
        <option value="">Destacados</option><option value="valorados">Mejor valorados</option><option value="nuevos">Novedades</option>
        <option value="precio-asc">Precio: menor a mayor</option><option value="precio-desc">Precio: mayor a menor</option>
      </select>
    </label>
  );
}
