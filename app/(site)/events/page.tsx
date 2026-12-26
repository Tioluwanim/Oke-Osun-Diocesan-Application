import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import EventsBrowser from '@/components/ui/EventsBrowser';
import { getEvents, getPrograms } from '@/lib/api';
import { longDate, today } from '@/lib/format';

export const metadata: Metadata = pageMetadata('/events');
export const revalidate = 3600;

export default async function EventsPage() {
  const [events, programs] = await Promise.all([getEvents(), getPrograms()]);
  const upcoming = events.filter((e) => e.date >= today()).sort((a, b) => a.date.localeCompare(b.date));
  const past = events.filter((e) => e.date < today()).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <>
      <PageHeader path="/events" title="Events and programmes" intro="Worship, fellowship, retreats and ministry opportunities across the Diocese." crumbs={[{ label: 'Events' }]} />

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

      <EventsBrowser upcoming={upcoming} past={past} />
    </>
  );
}
