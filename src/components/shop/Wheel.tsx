/** Ruleta en SVG: cada premio es un segmento; la rotación la controla quien la usa */
export type WheelPrize = { id: number; label: string; color: string };

export function Wheel({ prizes, rotation = 0, spinning = false, size = 360 }: { prizes: WheelPrize[]; rotation?: number; spinning?: boolean; size?: number }) {
  const n = prizes.length || 1, r = 150, cx = 160, cy = 160, step = (2 * Math.PI) / n;
  const pt = (a: number, rad = r) => [cx + rad * Math.sin(a), cy - rad * Math.cos(a)] as const;
  return (
    <div className="relative mx-auto" style={{ width: size, maxWidth: '100%', aspectRatio: '1' }}>
      <div className="absolute left-1/2 top-[-6px] z-10 -translate-x-1/2" aria-hidden>
        <svg width="34" height="40" viewBox="0 0 34 40"><path d="M17 40 2 8a16 16 0 1 1 30 0Z" fill="#C08A72" /><circle cx="17" cy="14" r="6" fill="#FAF6F1" /></svg>
      </div>
      <svg viewBox="0 0 320 320" className="h-full w-full drop-shadow-[0_20px_40px_rgba(43,33,28,0.25)]" role="img" aria-label="Ruleta de premios">
        <circle cx={cx} cy={cy} r={r + 8} fill="#B8975A" />
        <g style={{ transform: `rotate(${rotation}deg)`, transformOrigin: '160px 160px', transition: spinning ? 'transform 5.2s cubic-bezier(0.12, 0.8, 0.12, 1)' : 'none' }}>
          {prizes.map((p, i) => {
            const a0 = i * step, a1 = (i + 1) * step, [x0, y0] = pt(a0), [x1, y1] = pt(a1);
            const mid = (a0 + a1) / 2, [tx, ty] = pt(mid, r * 0.62);
            const dark = p.color.toLowerCase() === '#2b211c';
            return (
              <g key={p.id}>
                <path d={`M${cx},${cy} L${x0},${y0} A${r},${r} 0 0 1 ${x1},${y1} Z`} fill={p.color} stroke="#FAF6F1" strokeWidth="1.5" />
                <text x={tx} y={ty} fill={dark ? '#FAF6F1' : '#2B211C'} fontSize={p.label.length > 9 ? 12 : 15} fontWeight={700} fontFamily="Manrope Variable, sans-serif"
                  textAnchor="middle" dominantBaseline="middle" transform={`rotate(${(mid * 180) / Math.PI} ${tx} ${ty})`}>{p.label}</text>
              </g>
            );
          })}
          {Array.from({ length: n * 2 }, (_, i) => { const [x, y] = pt((i * step) / 2, r + 4); return <circle key={i} cx={x} cy={y} r="2.6" fill="#FAF6F1" />; })}
        </g>
        <circle cx={cx} cy={cy} r="34" fill="#FAF6F1" stroke="#B8975A" strokeWidth="3" />
        <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle" fontFamily="Cormorant Garamond, serif" fontSize="17" fontWeight={600} letterSpacing="2" fill="#2B211C">JELIZÉ</text>
      </svg>
    </div>
  );
}
