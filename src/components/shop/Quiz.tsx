'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Moon, RotateCcw, ShoppingBag, Sun } from 'lucide-react';
import { buildRoutine, type QuizAnswers } from '@/lib/quiz';
import { soles } from '@/lib/money';
import { ROUTINE_STEPS } from '@/lib/labels';
import { useCart } from '@/store/cart';
import { saveSkinProfile } from '@/server/actions/customer';

type Item = { id: number; slug: string; name: string; tagline: string; priceCents: number; image: string; size: string; stock: number; routineStep: string; timeOfUse: 'am' | 'pm' | 'ambos'; skinTypes: string[]; concerns: string[] };

const PREGUNTAS = [
  { k: 'skinType', t: '¿Cómo se siente tu piel a media tarde?', img: '/images/lifestyle/perfil.jpg', o: [['grasa', 'Brillante en todo el rostro', 'Piel grasa'], ['mixta', 'Brillo en la zona T, mejillas normales', 'Piel mixta'], ['seca', 'Tirante, a veces con descamación', 'Piel seca'], ['normal', 'Cómoda y equilibrada', 'Piel normal'], ['sensible', 'Se enrojece o irrita con facilidad', 'Piel sensible']] },
  { k: 'concern', t: '¿Qué te gustaría mejorar primero?', img: '/images/lifestyle/glow.jpg', o: [['acne', 'Granitos e imperfecciones', ''], ['manchas', 'Manchas y tono desigual', ''], ['arrugas', 'Líneas de expresión y firmeza', ''], ['deshidratacion', 'Deshidratación y tirantez', ''], ['poros', 'Poros visibles y brillo', ''], ['opacidad', 'Piel apagada, sin luz', ''], ['rojeces', 'Rojeces y sensibilidad', '']] },
  { k: 'sensitivity', t: '¿Qué tan reactiva es tu piel a productos nuevos?', img: '/images/lifestyle/crema-piel.jpg', o: [['baja', 'Casi nunca reacciona', ''], ['media', 'A veces, con ciertos activos', ''], ['alta', 'Reacciona con frecuencia', '']] },
  { k: 'ageRange', t: '¿En qué rango de edad estás?', img: '/images/lifestyle/sonrisa.jpg', o: [['18-24', 'De 18 a 24 años', ''], ['25-34', 'De 25 a 34 años', ''], ['35-44', 'De 35 a 44 años', ''], ['45+', '45 años o más', '']] },
] as const;

export function Quiz({ catalog, loggedIn }: { catalog: Item[]; loggedIn: boolean }) {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Partial<QuizAnswers>>({});
  const [saved, setSaved] = useState(false);
  const add = useCart((s) => s.add);
  const done = step >= PREGUNTAS.length;
  const routine = useMemo(() => (done ? buildRoutine(catalog, a as QuizAnswers) : null), [done, catalog, a]);
  const byId = (id: number) => catalog.find((p) => p.id === id)!;

  const choose = async (k: string, v: string) => {
    const next = { ...a, [k]: v };
    setA(next);
    setTimeout(() => setStep((s) => s + 1), 180);
    if (step === PREGUNTAS.length - 1 && loggedIn) {
      const r = buildRoutine(catalog, next as QuizAnswers);
      setSaved(await saveSkinProfile({ ...(next as QuizAnswers), routine: r }));
    }
  };

  if (done && routine) {
    const all = [...new Set([...routine.am, ...routine.pm])].map(byId);
    const total = all.reduce((s, p) => s + p.priceCents, 0);
    return (
      <div className="container-x py-12">
        <div className="text-center"><p className="eyebrow">Tu rutina personalizada</p><h1 className="mt-3 text-5xl md:text-6xl">Tu ritual JELIZÉ está listo</h1>
          <p className="mx-auto mt-4 max-w-xl text-cocoa">Para piel <b>{a.skinType}</b> con foco en <b>{PREGUNTAS[1].o.find((o) => o[0] === a.concern)?.[1].toLowerCase()}</b>. {saved && 'Guardamos tu perfil en tu cuenta.'}</p></div>
        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {[['Mañana', routine.am, Sun], ['Noche', routine.pm, Moon]].map(([t, ids, Icon]) => { const I = Icon as typeof Sun; return (
            <section key={t as string} className="card p-7">
              <h2 className="flex items-center gap-3 font-display text-3xl"><I className="text-clay" /> Rutina de {String(t).toLowerCase()}</h2>
              <ol className="mt-6 space-y-4">
                {(ids as number[]).map((id, i) => { const p = byId(id); return (
                  <li key={id} className="flex items-center gap-4">
                    <span className="font-display text-2xl italic text-clay">0{i + 1}</span>
                    <Link href={`/producto/${p.slug}`} className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-cream"><Image src={p.image} alt="" fill sizes="64px" className="object-cover" /></Link>
                    <div className="flex-1"><p className="text-[11px] font-bold uppercase tracking-widest text-taupe">{ROUTINE_STEPS[p.routineStep as keyof typeof ROUTINE_STEPS]}</p><Link href={`/producto/${p.slug}`} className="font-semibold hover:text-clay-dark">{p.name}</Link><p className="text-xs text-taupe">{p.tagline}</p></div>
                    <span className="text-sm font-bold">{soles(p.priceCents)}</span>
                  </li>); })}
              </ol>
            </section>); })}
        </div>
        <div className="mt-10 flex flex-col items-center gap-4 rounded-[32px] bg-espresso p-10 text-center text-ivory">
          <p className="font-display text-3xl">Tu rutina completa: {all.length} productos · {soles(total)}</p>
          <p className="text-sm text-ivory/70">Incluye el 3x2 en sérums si aplica y envío gratis desde S/ 149.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button onClick={() => all.forEach((p) => add({ productId: p.id, slug: p.slug, name: p.name, image: p.image, priceCents: p.priceCents, size: p.size }))} className="btn-clay px-8"><ShoppingBag size={17} /> Agregar toda la rutina</button>
            <button onClick={() => { setA({}); setStep(0); }} className="btn border border-ivory/30 text-ivory hover:bg-ivory/10"><RotateCcw size={16} /> Repetir el quiz</button>
          </div>
          {!loggedIn && <p className="text-xs text-ivory/60"><Link href="/cuenta/registro?next=/quiz" className="underline">Crea tu cuenta</Link> para guardar tu perfil de piel.</p>}
        </div>
      </div>
    );
  }

  const q = PREGUNTAS[step]!;
  return (
    <div className="container-x grid min-h-[70vh] items-center gap-12 py-12 lg:grid-cols-[1fr_1.1fr]">
      <div className="relative hidden aspect-[4/5] overflow-hidden rounded-[40px] lg:block"><Image key={q.img} src={q.img} alt="" fill priority sizes="45vw" className="animate-fade-up object-cover" /></div>
      <div>
        <div className="flex items-center gap-3 text-sm text-taupe">
          {step > 0 && <button onClick={() => setStep((s) => s - 1)} className="flex items-center gap-1 font-semibold text-cocoa hover:text-espresso"><ArrowLeft size={15} /> Atrás</button>}
          <span className="ml-auto">Pregunta {step + 1} de {PREGUNTAS.length}</span>
        </div>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-sand"><div className="h-full rounded-full bg-clay transition-all duration-500" style={{ width: `${((step + 1) / PREGUNTAS.length) * 100}%` }} /></div>
        <h1 key={q.t} className="mt-10 animate-fade-up text-4xl leading-tight md:text-5xl">{q.t}</h1>
        <div className="mt-8 grid gap-3">
          {q.o.map(([v, l, sub]) => (
            <button key={v} onClick={() => choose(q.k, v)} className={`group flex items-center justify-between rounded-2xl border-2 bg-white px-6 py-4 text-left transition hover:border-espresso ${a[q.k as keyof QuizAnswers] === v ? 'border-espresso' : 'border-sand'}`}>
              <span><span className="block font-semibold">{l}</span>{sub && <span className="text-xs text-taupe">{sub}</span>}</span>
              <ArrowRight size={18} className="text-taupe transition group-hover:translate-x-1 group-hover:text-espresso" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
