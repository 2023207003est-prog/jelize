import type { Metadata } from 'next';
import Link from 'next/link';
import { SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '@/components/shop/ProductCard';
import { SortSelect } from '@/components/shop/SortSelect';
import { CONCERNS, SKIN_TYPES } from '@/lib/labels';
import { getCategories, searchProducts, withPromoBadges } from '@/server/catalog';
import { getFavoriteIds } from '@/server/actions/customer';

type SP = Promise<Record<string, string | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams;
  const cats = await getCategories();
  const cat = cats.find((c) => c.slug === sp.categoria);
  return { title: cat ? `${cat.name} para el cuidado de la piel` : sp.q ? `Resultados para “${sp.q}”` : 'Tienda de skincare', description: cat?.description ?? 'Compra sérums, cremas, limpiadores y protectores solares con envío a todo el Perú.' };
}

export default async function TiendaPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const filters = {
    q: sp.q?.slice(0, 60), categoria: sp.categoria, piel: sp.piel, preocupacion: sp.preocupacion, orden: sp.orden,
    min: sp.min ? Number(sp.min) : undefined, max: sp.max ? Number(sp.max) : undefined, ofertas: sp.ofertas === '1',
  };
  const [cats, items, favs] = await Promise.all([getCategories(), searchProducts(filters).then(withPromoBadges), getFavoriteIds()]);
  const cat = cats.find((c) => c.slug === filters.categoria);
  const href = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams(Object.entries({ ...sp, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `/tienda${p.size ? `?${p}` : ''}`;
  };
  const activos = [
    cat && { k: 'categoria', l: cat.name }, filters.piel && { k: 'piel', l: `Piel ${SKIN_TYPES[filters.piel as keyof typeof SKIN_TYPES]?.toLowerCase()}` },
    filters.preocupacion && { k: 'preocupacion', l: CONCERNS[filters.preocupacion as keyof typeof CONCERNS] }, filters.q && { k: 'q', l: `“${filters.q}”` },
    filters.ofertas && { k: 'ofertas', l: 'En oferta' }, (filters.min || filters.max) && { k: 'max', l: `Hasta S/ ${filters.max}` },
  ].filter(Boolean) as { k: string; l: string }[];

  const Filtros = (
    <div className="space-y-8 text-sm">
      <Group title="Categoría">
        <FLink href={href({ categoria: undefined })} on={!filters.categoria}>Todas</FLink>
        {cats.map((c) => <FLink key={c.slug} href={href({ categoria: c.slug })} on={filters.categoria === c.slug}>{c.name}</FLink>)}
      </Group>
      <Group title="Tipo de piel">{Object.entries(SKIN_TYPES).map(([k, v]) => <FLink key={k} href={href({ piel: filters.piel === k ? undefined : k })} on={filters.piel === k}>{v}</FLink>)}</Group>
      <Group title="Preocupación">{Object.entries(CONCERNS).map(([k, v]) => <FLink key={k} href={href({ preocupacion: filters.preocupacion === k ? undefined : k })} on={filters.preocupacion === k}>{v}</FLink>)}</Group>
      <Group title="Precio">
        {[[60, 'Hasta S/ 60'], [90, 'Hasta S/ 90'], [150, 'Hasta S/ 150']].map(([m, l]) => <FLink key={m} href={href({ max: filters.max === m ? undefined : String(m), min: undefined })} on={filters.max === m}>{l}</FLink>)}
        <FLink href={href({ ofertas: filters.ofertas ? undefined : '1' })} on={filters.ofertas}>Solo ofertas</FLink>
      </Group>
    </div>
  );

  return (
    <div className="container-x pb-10 pt-10">
      <nav className="text-xs text-taupe" aria-label="Migas de pan"><Link href="/" className="hover:text-espresso">Inicio</Link> / <Link href="/tienda" className="hover:text-espresso">Tienda</Link>{cat && <> / {cat.name}</>}</nav>
      <header className="mt-5 max-w-3xl">
        <h1 className="text-5xl md:text-6xl">{cat?.name ?? (filters.q ? `Resultados para “${filters.q}”` : 'Toda la tienda')}</h1>
        <p className="mt-3 text-cocoa">{cat?.description ?? 'Activos de grado clínico para cada tipo de piel y cada preocupación. Envíos a todo el Perú.'}</p>
      </header>
      <div className="mt-10 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">{Filtros}</aside>
        <section>
          <div className="mb-6 flex flex-wrap items-center gap-3 border-b border-sand pb-5">
            <details className="lg:hidden"><summary className="btn-outline cursor-pointer list-none py-2.5"><SlidersHorizontal size={16} /> Filtros</summary><div className="mt-4 rounded-3xl border border-sand bg-white p-6">{Filtros}</div></details>
            <span className="text-sm text-taupe">{items.length} {items.length === 1 ? 'producto' : 'productos'}</span>
            {activos.map((a) => <Link key={a.k} href={href({ [a.k]: undefined, ...(a.k === 'max' ? { min: undefined } : {}) })} className="chip gap-1.5 hover:border-espresso">{a.l} <X size={12} /></Link>)}
            {activos.length > 0 && <Link href="/tienda" className="text-xs font-semibold text-clay-dark underline-offset-4 hover:underline">Limpiar filtros</Link>}
            <div className="ml-auto"><SortSelect value={filters.orden ?? ''} /></div>
          </div>
          {items.length ? (
            <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3">{items.map((p, i) => <ProductCard key={p.id} p={p} priority={i < 3} favorite={favs.has(p.id)} />)}</div>
          ) : (
            <div className="rounded-[32px] bg-cream p-16 text-center"><p className="font-display text-3xl">No encontramos productos con esos filtros</p><p className="mt-2 text-taupe">Prueba con menos filtros o haz el quiz para encontrar tu rutina.</p><div className="mt-6 flex justify-center gap-3"><Link href="/tienda" className="btn-primary">Ver todo</Link><Link href="/quiz" className="btn-outline">Hacer el quiz</Link></div></div>
          )}
        </section>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <div><p className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-taupe">{title}</p><div className="flex flex-col items-start gap-2">{children}</div></div>;
}
function FLink({ href, on, children }: { href: string; on?: boolean; children: React.ReactNode }) {
  return <Link href={href} scroll={false} className={`flex items-center gap-2.5 transition ${on ? 'font-semibold text-espresso' : 'text-cocoa hover:text-espresso'}`}><span className={`h-4 w-4 rounded-[5px] border ${on ? 'border-espresso bg-espresso shadow-[inset_0_0_0_3px_white]' : 'border-linen bg-white'}`} />{children}</Link>;
}
