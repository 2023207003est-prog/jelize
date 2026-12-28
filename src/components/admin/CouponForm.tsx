'use client';
import { useActionState } from 'react';
import { createCoupon } from '@/server/actions/admin';

export function CouponForm() {
  const [s, action, pending] = useActionState(createCoupon, null);
  const e = (k: string) => s?.errors?.[k] && <p className="mt-1 text-xs text-danger">{s.errors[k]}</p>;
  return (
    <form action={action} className="card grid gap-4 p-6 md:grid-cols-4">
      <p className="font-display text-2xl md:col-span-4">Crear cupón</p>
      <div><label className="label">Código</label><input name="code" className="input uppercase" placeholder="VERANO25" />{e('code')}</div>
      <div className="md:col-span-3"><label className="label">Descripción</label><input name="description" className="input" placeholder="25 % en toda la tienda" />{e('description')}</div>
      <div><label className="label">Tipo</label><select name="type" className="input"><option value="porcentaje">Porcentaje</option><option value="monto_fijo">Monto fijo (S/)</option><option value="envio_gratis">Envío gratis</option></select></div>
      <div><label className="label">Valor</label><input name="value" type="number" step="0.1" defaultValue={10} className="input" />{e('value')}</div>
      <div><label className="label">Compra mínima (S/)</label><input name="minSubtotal" type="number" step="0.1" defaultValue={0} className="input" /></div>
      <div><label className="label">Usos máximos</label><input name="maxUses" type="number" placeholder="Ilimitado" className="input" /></div>
      <div><label className="label">Vence el</label><input name="expiresAt" type="date" className="input" /></div>
      <div className="flex items-end md:col-span-3"><button disabled={pending} className="btn-primary">{pending ? 'Creando...' : 'Crear cupón'}</button>{s && <p className={`ml-4 text-sm font-semibold ${s.ok ? 'text-success' : 'text-danger'}`}>{s.message}</p>}</div>
    </form>
  );
}
