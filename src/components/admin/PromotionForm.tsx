'use client';
import { useActionState, useState } from 'react';
import type { Category } from '@/db/schema';
import { createPromotion } from '@/server/actions/admin';

export function PromotionForm({ categories }: { categories: Category[] }) {
  const [s, action, pending] = useActionState(createPromotion, null);
  const [type, setType] = useState('lleva_x_paga_y');
  return (
    <form action={action} className="card grid gap-4 p-6 md:grid-cols-4">
      <p className="font-display text-2xl md:col-span-4">Nueva promoción automática</p>
      <div className="md:col-span-2"><label className="label">Nombre</label><input name="name" className="input" placeholder="2x1 en mascarillas" /></div>
      <div><label className="label">Etiqueta</label><input name="badge" className="input" placeholder="2x1" /></div>
      <div><label className="label">Tipo</label><select name="type" value={type} onChange={(e) => setType(e.target.value)} className="input"><option value="lleva_x_paga_y">Lleva X, paga Y</option><option value="porcentaje_categoria">% en una categoría</option><option value="envio_gratis_desde">Envío gratis desde</option></select></div>
      {type !== 'envio_gratis_desde' && <div><label className="label">Categoría</label><select name="categoryId" className="input"><option value="">Toda la tienda</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>}
      {type === 'lleva_x_paga_y' && <><div><label className="label">Lleva</label><input name="buyQty" type="number" defaultValue={2} className="input" /></div><div><label className="label">Paga</label><input name="payQty" type="number" defaultValue={1} className="input" /></div></>}
      {type === 'porcentaje_categoria' && <div><label className="label">Porcentaje</label><input name="percent" type="number" defaultValue={20} className="input" /></div>}
      {type === 'envio_gratis_desde' && <div><label className="label">Desde (S/)</label><input name="minSubtotal" type="number" defaultValue={149} className="input" /></div>}
      <div><label className="label">Termina el (opcional)</label><input name="endsAt" type="date" className="input" /></div>
      <div className="flex items-end md:col-span-4"><button disabled={pending} className="btn-primary">{pending ? 'Creando...' : 'Crear promoción'}</button>{s && <p className={`ml-4 text-sm font-semibold ${s.ok ? 'text-success' : 'text-danger'}`}>{s.message}</p>}</div>
    </form>
  );
}
