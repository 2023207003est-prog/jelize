'use client';
import { useActionState } from 'react';
import { submitComplaint } from '@/server/actions/misc';

export function ComplaintForm() {
  const [s, action, pending] = useActionState(submitComplaint, null);
  if (s?.ok) return <p className="rounded-2xl bg-success/10 p-6 font-semibold text-success">{s.message}</p>;
  const e = (k: string) => s?.errors?.[k] && <p className="mt-1 text-xs text-danger">{s.errors[k]}</p>;
  return (
    <form action={action} className="card grid gap-4 p-7 sm:grid-cols-2">
      <div className="sm:col-span-2 flex gap-6 text-sm font-semibold"><label className="flex items-center gap-2"><input type="radio" name="kind" value="reclamo" defaultChecked className="accent-espresso" /> Reclamo</label><label className="flex items-center gap-2"><input type="radio" name="kind" value="queja" className="accent-espresso" /> Queja</label></div>
      <div><label className="label">Nombre completo</label><input name="name" className="input" />{e('name')}</div>
      <div><label className="label">DNI</label><input name="dni" maxLength={8} className="input" />{e('dni')}</div>
      <div><label className="label">Correo</label><input name="email" type="email" className="input" />{e('email')}</div>
      <div><label className="label">Celular</label><input name="phone" maxLength={9} className="input" />{e('phone')}</div>
      <div className="sm:col-span-2"><label className="label">N.º de pedido (opcional)</label><input name="orderCode" className="input" placeholder="JZ-10001" /></div>
      <div className="sm:col-span-2"><label className="label">Detalle</label><textarea name="detail" rows={4} className="input" />{e('detail')}</div>
      <div className="sm:col-span-2"><label className="label">Pedido del consumidor</label><textarea name="request" rows={2} className="input" />{e('request')}</div>
      <button disabled={pending} className="btn-primary sm:col-span-2">{pending ? 'Enviando...' : 'Registrar'}</button>
    </form>
  );
}
