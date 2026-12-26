import JsonLd from '@/components/seo/JsonLd';
import { absolute, buildMetadata, snippet } from '@/lib/seo';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import Notice from '@/components/ui/Notice';
import { getEvent, getEvents } from '@/lib/api';
import { longDate, today } from '@/lib/format';

export const revalidate = 3600;

/** Unknown ids are a real 404, not a streamed page with status 200. */
export const dynamicParams = false;

/** Old slug addresses still resolve; the canonical address is the id. */
export async function generateStaticParams() {
  return (await getEvents()).flatMap((e) => Array.from(new Set([e.id, e.slug])).map((id) => ({ id })));
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const e = await getEvent(params.id);
  if (!e) return {};
  return buildMetadata({ title: `${e.title}, ${longDate(e.date)}`, description: snippet(`${e.title} on ${longDate(e.date)} at ${e.location}. ${e.description}`), path: `/events/${e.id}`, image: e.image });
}

export default async function EventPage({ params }: { params: { id: string } }) {
  const e = await getEvent(params.id);
  if (!e) notFound();
  const over = e.date < today();

  return (
    <>
      <PageHeader path={`/events/${e.id}`} title={e.title} intro={longDate(e.date)} crumbs={[{ label: 'Events', href: '/events' }, { label: e.title }]} />
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'Event', name: e.title, startDate: e.date, description: e.description, url: absolute(`/events/${e.id}`),
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: { '@type': 'Place', name: e.location, address: e.location },
        organizer: { '@type': 'Organization', name: e.organizer, url: absolute('/') },
        ...(e.image && { image: absolute(e.image) }),
      }} />
      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-[3fr_2fr]">
          <div>
            {over && <div className="mb-8"><Notice>This event has already taken place.</Notice></div>}
            <p className="font-display text-2xl leading-relaxed">{e.description}</p>
            <dl className="rows mt-10">
              {[['Time', e.time], ['Venue', e.location], ['Organiser', e.organizer]].map(([k, v]) => (
                <div key={k} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]"><dt className="text-muted">{k}</dt><dd className="font-bold">{v}</dd></div>
              ))}
            </dl>
            {!over && e.registrationRequired && e.registrationUrl && <Link href={e.registrationUrl} className="btn btn-crimson mt-10">Register</Link>}
          </div>
          {e.image && <div className="arch relative aspect-[4/5] w-full max-w-sm"><Image src={e.image} alt={e.title} fill sizes="384px" className="object-cover" /></div>}
        </div>
      </section>
    </>
  );
}
