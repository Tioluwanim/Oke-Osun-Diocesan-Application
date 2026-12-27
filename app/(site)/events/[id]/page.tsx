import JsonLd from '@/components/seo/JsonLd';
import { buildMetadata, snippet } from '@/lib/seo';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import Notice from '@/components/ui/Notice';
import { getEvent, getEvents } from '@/lib/api';
import { eventJsonLd, isOver } from '@/lib/events/schema';
import { longDate } from '@/lib/format';

export const revalidate = 60;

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
  const over = isOver(e);
  const cancelled = e.eventStatus === 'cancelled';
  const schema = eventJsonLd(e);
  const when = e.endDate && e.endDate !== e.date ? `${longDate(e.date)} to ${longDate(e.endDate)}` : longDate(e.date);
  const notice = cancelled ? 'This event has been cancelled.'
    : e.eventStatus === 'postponed' ? 'This event has been postponed. A new date has not been announced.'
    : over ? 'This event has already taken place.'
    : e.eventStatus === 'rescheduled' && e.previousStartDate ? `This event has moved from ${longDate(e.previousStartDate)}.`
    : e.eventStatus === 'movedOnline' ? 'This event has moved online.' : '';
  const details = [
    ['Time', [e.time, e.endTime].filter(Boolean).join(' to ')],
    ['Venue', [e.location, e.address].filter(Boolean).join(', ')],
    ['Organiser', e.organizer],
    ['Ministering', e.performers?.map((p) => p.name).join(', ')],
    ['Admission', e.admission === 'free' ? 'Free' : e.admission === 'paid' && e.price !== undefined ? `₦${e.price.toLocaleString('en-NG')}` : ''],
  ].filter(([, v]) => v);

  return (
    <>
      <PageHeader path={`/events/${e.id}`} title={e.title} intro={when} crumbs={[{ label: 'Events', href: '/events' }, { label: e.title }]} />
      {schema && <JsonLd data={schema} />}
      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-[3fr_2fr]">
          <div>
            {notice && <div className="mb-8"><Notice>{notice}</Notice></div>}
            <p className="font-display text-2xl leading-relaxed">{e.description}</p>
            <dl className="rows mt-10">
              {details.map(([k, v]) => (
                <div key={k} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr]"><dt className="text-muted">{k}</dt><dd className="font-bold">{v}</dd></div>
              ))}
            </dl>
            <div className="mt-10 flex flex-wrap gap-3 empty:hidden">
              {!over && !cancelled && e.registrationUrl && <Link href={e.registrationUrl} className="btn btn-crimson">Register</Link>}
              {!over && !cancelled && e.onlineUrl && <a href={e.onlineUrl} className="btn btn-line" target="_blank" rel="noopener noreferrer">Join online</a>}
            </div>
          </div>
          {e.image && <div className="arch relative aspect-[4/5] w-full max-w-sm"><Image src={e.image} alt={e.title} fill sizes="384px" className="object-cover" /></div>}
        </div>
      </section>
    </>
  );
}
