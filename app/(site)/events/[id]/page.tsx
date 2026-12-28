import JsonLd from '@/components/seo/JsonLd';
import { buildMetadata, snippet } from '@/lib/seo';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import EventView from '@/components/events/EventView';
import { getEvent, getEvents } from '@/lib/api';
import { getPublicContent } from '@/lib/cms/public';
import { eventJsonLd } from '@/lib/events/schema';
import { longDate } from '@/lib/format';

export const revalidate = 60;

/** Old slug addresses still resolve; the canonical address is the id. */
export async function generateStaticParams() {
  return (await getEvents()).flatMap((e) => Array.from(new Set([e.id, e.slug])).map((id) => ({ id })));
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const e = await getEvent(params.id);
  if (!e) return {};
  const theme = e.theme ? ` Theme: ${e.theme}.` : '';
  return buildMetadata({ title: `${e.title}, ${longDate(e.date)}`, description: snippet(`${e.title} on ${longDate(e.date)} at ${e.location}.${theme} ${e.description}`), path: `/events/${e.id}`, image: e.image });
}

export default async function EventPage({ params }: { params: { id: string } }) {
  const [e, events, { media }] = await Promise.all([getEvent(params.id), getEvents(), getPublicContent()]);
  if (!e) notFound();
  const schema = eventJsonLd(e);
  const when = e.endDate && e.endDate !== e.date ? `${longDate(e.date)} to ${longDate(e.endDate)}` : longDate(e.date);
  // Nearest in date, featured celebrations first.
  const distance = (date: string) => Math.abs(Date.parse(date) - Date.parse(e.date));
  const related = events.filter((x) => x.id !== e.id).sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || distance(a.date) - distance(b.date)).slice(0, 3);

  return (
    <>
      <PageHeader path={`/events/${e.id}`} title={e.title} intro={when} crumbs={[{ label: 'Events', href: '/events' }, { label: e.title }]} />
      {schema && <JsonLd data={schema} />}
      <EventView event={e} media={media} related={related} />
    </>
  );
}
