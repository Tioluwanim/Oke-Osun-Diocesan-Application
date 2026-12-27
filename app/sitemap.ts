import type { MetadataRoute } from 'next';
import { getArchdeaconries, getEvents, getNews, getPrograms, getSermons } from '@/lib/api';
import { CONFIRMED, absolute, indexablePages } from '@/lib/seo';

export const revalidate = 60;

/** lastModified is set only where the content has a real publication date. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [arch, events, programs, news, sermons] = await Promise.all([getArchdeaconries(), getEvents(), getPrograms(), getNews(), getSermons()]);
  return [
    ...indexablePages().map((p) => ({ url: absolute(p) })),
    ...arch.map((a) => ({ url: absolute(`/archdeaconries/${a.slug}`) })),
    ...events.map((e) => ({ url: absolute(`/events/${e.id}`) })),
    ...programs.map((p) => ({ url: absolute(`/programs/${p.id}`) })),
    ...news.filter((n) => CONFIRMED.news || n.verified).map((n) => ({ url: absolute(`/news/${n.slug}`), lastModified: n.date })),
    ...(CONFIRMED.sermons ? sermons.map((s) => ({ url: absolute(`/sermons/${s.id}`), lastModified: s.date })) : []),
  ];
}
