'use client';
import Link from 'next/link';
import { useActionState } from 'react';
import { login, register } from '@/server/actions/auth';

export function AuthForm({ mode, next }: { mode: 'login' | 'register'; next?: string }) {
  const [state, action, pending] = useActionState(mode === 'login' ? login : register, null);
  const err = (k: string) => state?.errors?.[k] && <p className="mt-1 text-xs font-medium text-danger">{state.errors[k]}</p>;
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next ?? ''} />
      {mode === 'register' && <div><label className="label" htmlFor="name">Nombre completo</label><input id="name" name="name" className="input" autoComplete="name" />{err('name')}</div>}
      <div><label className="label" htmlFor="email">Correo</label><input id="email" name="email" type="email" className="input" autoComplete="email" />{err('email')}</div>
      {mode === 'register' && <div><label className="label" htmlFor="phone">Celular (opcional)</label><input id="phone" name="phone" inputMode="numeric" maxLength={9} className="input" placeholder="9XXXXXXXX" autoComplete="tel" />{err('phone')}</div>}
      <div><label className="label" htmlFor="password">Contraseña</label><input id="password" name="password" type="password" className="input" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />{err('password')}
        {mode === 'register' && <p className="mt-1 text-xs text-taupe">Mínimo 8 caracteres, con letras y números.</p>}</div>
      {state && !state.ok && <p role="alert" className="rounded-xl bg-danger/10 p-3 text-sm font-semibold text-danger">{state.message}</p>}
      <button disabled={pending} className="btn-primary w-full py-4">{pending ? 'Un momento...' : mode === 'login' ? 'Ingresar' : 'Crear mi cuenta'}</button>
      <p className="text-center text-sm text-cocoa">
        {mode === 'login' ? <>¿Aún no tienes cuenta? <Link href={`/cuenta/registro${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-espresso underline underline-offset-4">Regístrate</Link></>
          : <>¿Ya tienes cuenta? <Link href={`/cuenta/ingresar${next ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-espresso underline underline-offset-4">Ingresa</Link></>}
      </p>
    </form>
  );
}
