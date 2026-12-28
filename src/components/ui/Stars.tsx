export function Stars({ value, size = 14, className = '' }: { value: number; size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${value} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i + 1));
        return (
          <svg key={i} width={size} height={size} viewBox="0 0 20 20" aria-hidden>
            <defs><linearGradient id={`s${i}-${Math.round(value * 10)}`}><stop offset={`${fill * 100}%`} stopColor="#B8975A" /><stop offset={`${fill * 100}%`} stopColor="#E7DCCF" /></linearGradient></defs>
            <path fill={`url(#s${i}-${Math.round(value * 10)})`} d="M10 1.6l2.5 5.3 5.8.7-4.3 4 1.1 5.8L10 14.6l-5.1 2.8L6 11.6 1.7 7.6l5.8-.7z" />
          </svg>
        );
      })}
    </span>
  );
}
