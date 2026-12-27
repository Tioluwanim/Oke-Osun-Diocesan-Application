/** Three lancet windows after the cathedral's, glazed in the colour of the church season. */
const LIGHTS = [0, 100, 200].map((x, i) => {
  const top = i === 1 ? 8 : 52;
  const arch = (n: number) => `M${x + 10 + n} 200V${top + 62}Q${x + 10 + n} ${top + 22 + n} ${x + 50} ${top + n}Q${x + 90 - n} ${top + 22 + n} ${x + 90 - n} ${top + 62}V200`;
  return { x, top, outer: arch(0), inner: arch(9) };
});
// Pane brightness, repeated across the glass so no two neighbours match.
const TONES = [0.95, 0.45, 0.7, 0.3, 0.8, 0.55, 0.38];

export default function Windows({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 300 200" className={className}>
      {LIGHTS.map(({ x, top, outer, inner }, i) => (
        <g key={x}>
          <clipPath id={`light-${i}`}><path d={inner} /></clipPath>
          <g clipPath={`url(#light-${i})`} stroke="var(--color-night)" strokeWidth="1.6">
            {Array.from({ length: 24 }, (_, n) => {
              const col = n % 3;
              const y = top + Math.floor(n / 3) * 24 + (col === 1 ? 10 : 0);
              return <path key={n} d={`M${x + 19 + col * 21} ${y}l21 -10v24l-21 10z`} fill={n % 8 === 3 ? 'var(--color-gold)' : 'var(--season)'} fillOpacity={TONES[(n + i * 2) % TONES.length]} />;
            })}
          </g>
          <path d={inner} fill="none" stroke="var(--color-gold)" strokeOpacity="0.6" />
          <path d={outer} fill="none" stroke="var(--color-gold)" strokeOpacity="0.35" />
        </g>
      ))}
    </svg>
  );
}
