'use client';
import Image from 'next/image';
import { useActionState, useState } from 'react';
import type { Category, Product } from '@/db/schema';
import { CONCERNS, ROUTINE_STEPS, SKIN_TYPES } from '@/lib/labels';
import { saveProduct } from '@/server/actions/admin';

export function ProductForm({ product, categories, images }: { product?: Product; categories: Category[]; images: string[] }) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const [img, setImg] = useState(product?.image ?? images[0] ?? '');
  const e = (k: string) => state?.errors?.[k] && <p className="mt-1 text-xs text-danger">{state.errors[k]}</p>;
  const p = product;
  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[1fr_340px]">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="space-y-6">
        <section className="card grid gap-4 p-6 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Nombre</label><input name="name" defaultValue={p?.name} className="input" />{e('name')}</div>
          <div className="sm:col-span-2"><label className="label">Frase corta</label><input name="tagline" defaultValue={p?.tagline} className="input" />{e('tagline')}</div>
          <div className="sm:col-span-2"><label className="label">Descripción</label><textarea name="description" rows={4} defaultValue={p?.description} className="input" />{e('description')}</div>
          <div className="sm:col-span-2"><label className="label">Modo de uso</label><textarea name="howToUse" rows={2} defaultValue={p?.howToUse} className="input" />{e('howToUse')}</div>
        </section>
        <section className="card grid gap-4 p-6 sm:grid-cols-3">
          <div><label className="label">Precio (S/)</label><input name="price" type="number" step="0.1" defaultValue={p ? p.priceCents / 100 : ''} className="input" />{e('price')}</div>
          <div><label className="label">Precio antes (S/)</label><input name="compareAt" type="number" step="0.1" defaultValue={p?.compareAtCents ? p.compareAtCents / 100 : ''} className="input" /></div>
          <div><label className="label">Stock</label><input name="stock" type="number" min={0} defaultValue={p?.stock ?? 0} className="input" />{e('stock')}</div>
          <div><label className="label">SKU</label><input name="sku" defaultValue={p?.sku} className="input font-mono" />{e('sku')}</div>
          <div><label className="label">Presentación</label><input name="size" defaultValue={p?.size} placeholder="30 ml" className="input" />{e('size')}</div>
          <div><label className="label">Categoría</label><select name="categoryId" defaultValue={p?.categoryId} className="input">{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div><label className="label">Paso de rutina</label><select name="routineStep" defaultValue={p?.routineStep ?? 'serum'} className="input">{Object.entries(ROUTINE_STEPS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
          <div><label className="label">Momento de uso</label><select name="timeOfUse" defaultValue={p?.timeOfUse ?? 'ambos'} className="input"><option value="am">Mañana</option><option value="pm">Noche</option><option value="ambos">Mañana y noche</option></select></div>
        </section>
        <section className="card grid gap-6 p-6 sm:grid-cols-2">
          <fieldset><legend className="label">Tipos de piel</legend><div className="flex flex-wrap gap-2">{Object.entries(SKIN_TYPES).map(([k, l]) => <label key={k} className="chip cursor-pointer gap-1.5"><input type="checkbox" name="skinTypes" value={k} defaultChecked={p?.skinTypes.includes(k)} className="accent-espresso" />{l}</label>)}</div></fieldset>
          <fieldset><legend className="label">Preocupaciones</legend><div className="flex flex-wrap gap-2">{Object.entries(CONCERNS).map(([k, l]) => <label key={k} className="chip cursor-pointer gap-1.5"><input type="checkbox" name="concerns" value={k} defaultChecked={p?.concerns.includes(k)} className="accent-espresso" />{l}</label>)}</div></fieldset>
        </section>
      </div>
      <aside className="space-y-6">
        <section className="card p-6">
          <label className="label">Imagen principal</label>
          <div className="relative mb-3 aspect-[4/5] overflow-hidden rounded-2xl bg-cream">{img && <Image src={img} alt="" fill sizes="300px" className="object-cover" />}</div>
          <select name="image" value={img} onChange={(ev) => setImg(ev.target.value)} className="input text-sm">{images.map((i) => <option key={i} value={i}>{i.split('/').pop()}</option>)}</select>
          <p className="mt-2 text-xs text-taupe">Sube nuevas fotos a /public/images/products o conecta un almacenamiento (S3, Cloudinary).</p>
        </section>
        <section className="card space-y-3 p-6 text-sm font-semibold">
          <label className="flex items-center gap-2"><input type="checkbox" name="active" value="1" defaultChecked={p?.active ?? true} className="accent-espresso" /> Visible en la tienda</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="isBestseller" value="1" defaultChecked={p?.isBestseller} className="accent-espresso" /> Best seller</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="isNew" value="1" defaultChecked={p?.isNew} className="accent-espresso" /> Nuevo</label>
        </section>
        {state && !state.ok && <p className="rounded-xl bg-danger/10 p-3 text-sm font-semibold text-danger">{state.message}</p>}
        <button disabled={pending} className="btn-primary w-full py-4">{pending ? 'Guardando...' : 'Guardar producto'}</button>
      </aside>
    </form>
  );
}
