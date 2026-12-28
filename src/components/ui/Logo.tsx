/** Logotipo de JELIZÉ: monograma en arco + logotipo tipográfico */
export function Logo({ className = '', light = false }: { className?: string; light?: boolean }) {
  const c = light ? '#FAF6F1' : '#2B211C';
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} aria-label="JELIZÉ">
      <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" aria-hidden>
        <path d="M6 34V18a14 14 0 0 1 28 0v16" fill="none" stroke={c} strokeWidth="1.4" />
        <path d="M23.5 13v12.5a5 5 0 0 1-9.6 1.9" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="27.5" cy="9.5" r="1.6" fill="#C08A72" />
      </svg>
      <span className="font-display text-[26px] font-medium leading-none tracking-[0.22em]" style={{ color: c }}>
        JELIZ<span className="relative">É</span>
      </span>
    </span>
  );
}
