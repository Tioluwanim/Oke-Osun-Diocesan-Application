import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import EventRows from '@/components/ui/EventRows';
import { getEvents, getPrograms } from '@/lib/api';
import { longDate, monthYear, today } from '@/lib/format';
import type { Event } from '@/types';

export const metadata: Metadata = { title: 'Events and programmes' };
export const revalidate = 3600;

function ByMonth({ events }: { events: Event[] }) {
  const months = new Map<string, Event[]>();
  events.forEach((e) => months.set(monthYear(e.date), [...(months.get(monthYear(e.date)) ?? []), e]));
  return (
    <>
      {[...months].map(([month, list]) => (
        <div key={month} className="mt-12 grid gap-4 lg:grid-cols-[1fr_3fr]">
          <h3 className="self-start lg:sticky lg:top-28">{month}</h3>
          <EventRows events={list} />
        </div>
      ))}
    </>
  );
}

export default async function EventsPage() {
  const [events, programs] = await Promise.all([getEvents(), getPrograms()]);
  const upcoming = events.filter((e) => e.date >= today()).sort((a, b) => a.date.localeCompare(b.date));
  const past = events.filter((e) => e.date < today()).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <PageHeader title="Events and programmes" intro="Worship, fellowship, retreats and ministry opportunities across the Diocese." crumbs={[{ label: 'Events' }]} />

      <section id="programmes" className="section scroll-mt-20 bg-paper">
        <div className="wrap">
          <h2>Programmes and registration</h2>
          {programs.length === 0 ? <EmptyState title="No programmes are listed" /> : (
            <ul className="rows mt-10">
              {programs.map((p) => (
                <li key={p.id} className="grid gap-3 py-6 md:grid-cols-[2fr_1fr_auto] md:items-center md:gap-8">
                  <div><h3>{p.title}</h3><p className="text-muted">{p.location}</p></div>
                  <p>{longDate(p.date)}<span className="block text-sm text-muted">{p.registrationDeadline < today() ? 'Registration closed' : `Register by ${longDate(p.registrationDeadline)}`}</span></p>
                  <Link href={`/programs/${p.id}`} className="btn btn-line">View programme</Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Upcoming events</h2>
          {upcoming.length ? <ByMonth events={upcoming} /> : <div className="mt-8"><EmptyState title="The next calendar is not published yet" message="Past events from the current itinerary are listed below." /></div>}
          {past.length > 0 && (
            <details className="mt-14 border-t-2 border-night pt-6" open={!upcoming.length}>
              <summary className="cursor-pointer font-display text-3xl">Past events ({past.length})</summary>
              <ByMonth events={past} />
            </details>
          )}
        </div>
      </section>
    </>
  );
}
