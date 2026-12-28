'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Copy, Download, PartyPopper, Share, Smartphone } from 'lucide-react';
import { Wheel, type WheelPrize } from './Wheel';

type Won = { code: string; description: string; expiresAt: string | null; prizeIndex: number };
type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export function AppRoulette({ prizes, loggedIn, soloApp, won: initialWon }: { prizes: WheelPrize[]; loggedIn: boolean; soloApp: boolean; won: Won | null }) {
  const [standalone, setStandalone] = useState(false);
  const [platform, setPlatform] = useState<'android' | 'ios' | 'desktop'>('desktop');
  const [installEvt, setInstallEvt] = useState<BIPEvent | null>(null);
  const [rotation, setRotation] = useState(() => (initialWon ? -((initialWon.prizeIndex + 0.5) * 360) / prizes.length : -12));
  const [spinning, setSpinning] = useState(false);
  const [won, setWon] = useState<Won | null>(initialWon);
  const [showWin, setShowWin] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & { standalone?: boolean };
    setStandalone(window.matchMedia('(display-mode: standalone)').matches || nav.standalone === true);
    const ua = navigator.userAgent;
    setPlatform(/iPhone|iPad|iPod/.test(ua) ? 'ios' : /Android/.test(ua) ? 'android' : 'desktop');
    const h = (e: Event) => { e.preventDefault(); setInstallEvt(e as BIPEvent); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);

  const canSpin = loggedIn && !won && (standalone || !soloApp);

  const spin = async () => {
    setError(''); setSpinning(true);
    const res = await fetch('/api/ruleta/girar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ standalone, platform }) });
    const data = await res.json();
    if (!res.ok) { setError(data.error); setSpinning(false); return; }
    const center = ((data.prizeIndex + 0.5) * 360) / prizes.length;
    const jitter = (Math.random() - 0.5) * (300 / prizes.length) * 0.6;
    setRotation((r) => r - (r % 360) + 360 * 7 - center + jitter);
    setTimeout(() => { setSpinning(false); setWon({ code: data.coupon.code, description: data.coupon.description, expiresAt: data.coupon.expiresAt, prizeIndex: data.prizeIndex }); setShowWin(true); }, 5400);
  };

  return (
    <div className="grid items-center gap-14 lg:grid-cols-2">
      <div className="order-2 lg:order-1"><Wheel prizes={prizes} rotation={rotation} spinning={spinning} size={460} /></div>
      <div className="order-1 lg:order-2">
        <p className="eyebrow text-clay">Ruleta de bienvenida</p>
        <h2 className="mt-4 text-5xl leading-tight md:text-6xl">Gira y gana <em className="text-clay">hasta 30 % OFF</em></h2>
        <p className="mt-4 text-ivory/70">Un giro por cliente. El cupón se guarda en tu cuenta, es personal y vale 15 días.</p>

        <div className="mt-8 rounded-3xl border border-ivory/15 bg-ivory/5 p-6">
          {won ? (
            <div className={showWin ? 'animate-fade-up' : ''}>
              <p className="flex items-center gap-2 font-display text-3xl"><PartyPopper className="text-clay" /> {won.description.replace('Ruleta de la app: ', '¡Ganaste ')}!</p>
              <div className="mt-4 flex items-center gap-3">
                <span className="rounded-2xl bg-ivory px-5 py-3 font-mono text-xl font-bold tracking-[0.2em] text-espresso">{won.code}</span>
                <button onClick={() => { navigator.clipboard.writeText(won.code); setCopied(true); }} className="btn border border-ivory/30 py-3 text-ivory hover:bg-ivory/10"><Copy size={16} /> {copied ? 'Copiado' : 'Copiar'}</button>
              </div>
              {won.expiresAt && <p className="mt-3 text-sm text-ivory/60">Úsalo antes del {new Date(won.expiresAt).toLocaleDateString('es-PE', { day: 'numeric', month: 'long' })} al pagar.</p>}
              <Link href="/tienda" className="btn-clay mt-5">Usar mi cupón ahora</Link>
            </div>
          ) : !loggedIn ? (
            <><p className="font-semibold">Crea tu cuenta o ingresa para girar</p><p className="mt-1 text-sm text-ivory/60">Así guardamos tu premio de forma segura.</p>
              <div className="mt-5 flex flex-wrap gap-3"><Link href="/cuenta/registro?next=/app%23ruleta" className="btn-clay">Crear cuenta</Link><Link href="/cuenta/ingresar?next=/app%23ruleta" className="btn border border-ivory/30 text-ivory hover:bg-ivory/10">Ya tengo cuenta</Link></div></>
          ) : canSpin ? (
            <><p className="font-semibold">¡Tu giro está listo!</p><button onClick={spin} disabled={spinning} className="btn-clay mt-5 px-10 py-4 text-base">{spinning ? 'Girando...' : 'Girar la ruleta'}</button></>
          ) : (
            <>
              <p className="flex items-center gap-2 font-semibold"><Smartphone size={18} className="text-clay" /> Instala la app para desbloquear tu giro</p>
              {installEvt ? (
                <button onClick={async () => { await installEvt.prompt(); setInstallEvt(null); }} className="btn-clay mt-5"><Download size={17} /> Instalar JELIZÉ</button>
              ) : platform === 'ios' ? (
                <ol className="mt-4 space-y-2 text-sm text-ivory/75"><li>1. Toca <Share size={14} className="inline" /> <b>Compartir</b> en Safari</li><li>2. Elige <b>Agregar a inicio</b></li><li>3. Abre JELIZÉ desde tu pantalla de inicio y gira</li></ol>
              ) : (
                <ol className="mt-4 space-y-2 text-sm text-ivory/75"><li>1. Abre esta página en <b>Chrome</b> desde tu celular</li><li>2. Toca <b>Instalar app</b> (o menú ⋮ → Agregar a pantalla de inicio)</li><li>3. Abre JELIZÉ desde el ícono y gira la ruleta</li></ol>
              )}
            </>
          )}
          {error && <p role="alert" className="mt-4 text-sm font-semibold text-clay">{error}</p>}
        </div>
        <p className="mt-4 text-xs text-ivory/40">Premios: 10 %, 15 %, 20 %, 25 % o 30 % OFF, envío gratis, S/ 20 o S/ 50 de descuento (con compra mínima). El resultado se decide en el servidor de forma aleatoria y segura.</p>
      </div>
    </div>
  );
}
