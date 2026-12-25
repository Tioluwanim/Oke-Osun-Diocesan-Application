import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import Notice from '@/components/ui/Notice';
import { getEvent, getEvents } from '@/lib/api';
import { longDate, today } from '@/lib/format';

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getEvents()).map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  return { title: (await getEvent(params.id))?.title ?? 'Event' };
}

export default async function EventPage({ params }: { params: { id: string } }) {
  const e = await getEvent(params.id);
  if (!e) notFound();
  const over = e.date < today();

  return (
    <>
      <PageHeader title={e.title} intro={longDate(e.date)} crumbs={[{ label: 'Events', href: '/events' }, { label: e.title }]} />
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
          {e.image && <div className="arch relative aspect-[4/5] w-full max-w-sm"><Image src={e.image} alt="" fill sizes="384px" className="object-cover" /></div>}
        </div>
      </section>
    </>
  );
}
