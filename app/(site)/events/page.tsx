import ChurchYear from '@/components/church/ChurchYear';
import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import EventRows from '@/components/ui/EventRows';
import EventsBrowser from '@/components/ui/EventsBrowser';
import EventArchive from '@/components/events/EventArchive';
import { getPublicContent } from '@/lib/cms/public';
import { getEvents, getPrograms } from '@/lib/api';
import { longDate, today } from '@/lib/format';
import { isOver } from '@/lib/events/schema';

export const metadata: Metadata = pageMetadata('/events');
export const revalidate = 60;

export default async function EventsPage() {
  const [events, programs, { media }] = await Promise.all([getEvents(), getPrograms(), getPublicContent()]);
  const ongoing = events.filter((e) => !isOver(e) && e.date <= today());
  const upcoming = events.filter((e) => e.date > today()).sort((a, b) => a.date.localeCompare(b.date));
  const past = events.filter((e) => isOver(e)).sort((a, b) => b.date.localeCompare(a.date));

  const open = programs.filter((p) => p.registrationDeadline >= today());
  const closed = programs.filter((p) => p.registrationDeadline < today());

  const programmes = (
    <section id="programmes" className="section scroll-mt-20 bg-paper">
      <div className="wrap">
        <h2>{open.length ? 'Programmes and registration' : 'Past programmes'}</h2>
        {programs.length === 0 && <EmptyState title="No programmes are listed" />}
        {open.length > 0 && (
          <ul className="rows mt-10">
            {open.map((p) => (
              <li key={p.id} className="grid gap-3 py-6 md:grid-cols-[2fr_1fr_auto] md:items-center md:gap-8">
                <div><h3>{p.title}</h3><p className="text-muted">{p.location}</p></div>
                <p>{longDate(p.date)}<span className="block text-sm text-muted">Register by {longDate(p.registrationDeadline)}</span></p>
                <Link href={`/programs/${p.id}`} className="btn btn-crimson">Register</Link>
              </li>
            ))}
          </ul>
        )}
        {closed.length > 0 && (
          <>
            {open.length === 0 ? <p className="lead mt-4">Registration has closed for these.</p> : <h3 className="mt-12">Registration closed</h3>}
            <ul className="rows mt-6">
              {closed.map((p) => (
                <li key={p.id}>
                  <Link href={`/programs/${p.id}`} className="row-link group grid gap-1 py-4 md:grid-cols-[2fr_1fr] md:gap-8">
                    <span className="font-display text-xl group-hover:text-crimson">{p.title}</span>
                    <span className="text-muted md:text-right">{longDate(p.date)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );

  return (
    <>
      <PageHeader path="/events" title="Events and programmes" intro="Worship, fellowship, retreats and ministry opportunities across the Diocese." crumbs={[{ label: 'Events' }]} />

      {open.length > 0 && programmes}
      {ongoing.length > 0 && (
        <section className="section pb-0"><div className="wrap"><h2>Happening now</h2><div className="mt-6"><EventRows events={ongoing} /></div></div></section>
      )}
      {upcoming.length === 0 && <ChurchYear />}
      <EventArchive events={past} media={media} />
      <EventsBrowser upcoming={upcoming} past={past} />
      {open.length === 0 && programmes}
    </>
  );
}
