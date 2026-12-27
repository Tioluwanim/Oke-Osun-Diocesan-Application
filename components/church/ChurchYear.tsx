import { churchYear, iso, nextFeasts } from '@/lib/church-year';
import { longDate } from '@/lib/format';

/** The year drawn to scale, with today marked, and the principal days still to come. */
export default function ChurchYear({ className = '' }: { className?: string }) {
  const { year, current, now } = churchYear();
  const start = year[0]!.start;
  const span = year.at(-1)!.end - start;
  const at = ((now - start) / span) * 100;

  return (
    <section className={`section on-dark bg-night text-white ${className}`} aria-labelledby="church-year">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 id="church-year">The church year</h2>
            <p className="mt-4 max-w-xl text-lg text-white/80">
              We are in the season of <strong style={{ color: current.colour }} className="brightness-150">{current.name}</strong>, until {longDate(iso(current.end - 86_400_000))}.
            </p>
          </div>
          <p className="font-display text-2xl text-white/70">{current.reading}</p>
        </div>

        <div className="relative mt-12" aria-hidden="true">
          <div className="flex h-16 gap-1 sm:h-24">
            {year.map((s) => (
              <span key={s.key} style={{ flexGrow: s.end - s.start, background: s.colour }} className={`arch-top min-w-[3px] basis-0 ${s.key === current.key ? '' : 'opacity-40'}`} />
            ))}
          </div>
          <span className="absolute -top-3 bottom-0 w-0.5 bg-white" style={{ left: `${at}%` }}>
            <span className="absolute -left-[5px] -top-1.5 h-3 w-3 rounded-full bg-white" />
          </span>
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {year.map((s) => (
            <li key={s.key} className={`flex items-center gap-2 ${s.key === current.key ? 'font-bold' : 'text-white/65'}`} aria-current={s.key === current.key ? 'true' : undefined}>
              <span className="h-3 w-3 rounded-full" style={{ background: s.colour }} />{s.name}
            </li>
          ))}
        </ul>

        <h3 className="mt-14">Days to prepare for</h3>
        <ol className="mt-5 grid border-t border-white/20 sm:grid-cols-5">
          {nextFeasts(5).map((f) => (
            <li key={f.date} className="border-b border-white/20 py-5 sm:pr-4">
              <p className="font-display text-2xl">{f.name}</p>
              <p className="mt-1 text-sm text-white/70">{longDate(f.date)}</p>
              <p className="text-sm text-gold">{f.days === 0 ? 'Today' : f.days === 1 ? 'Tomorrow' : `In ${f.days} days`}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
