import { NAV } from '@/components/layout/nav';
import { getArchdeaconries, getEvents, getNews, getSermons } from '@/lib/api';
import { longDate } from '@/lib/format';

export interface SearchEntry { title: string; href: string; kind: string; detail: string }

export async function getSearchIndex(): Promise<SearchEntry[]> {
  const [arch, events, news, sermons] = await Promise.all([getArchdeaconries(), getEvents(), getNews(), getSermons()]);
  const pages = NAV.flatMap((g) => g.items).filter((i) => !i.href.includes('#'));
  return [
    ...[...pages, { label: 'Contact', href: '/contact', note: 'Phone, email and map' }, { label: 'Give', href: '/support', note: 'Support the Diocese' }]
      .map((i) => ({ title: i.label, href: i.href, kind: 'Page', detail: i.note ?? '' })),
    ...arch.map((a) => ({ title: a.name, href: `/archdeaconries/${a.slug}`, kind: 'Archdeaconry', detail: `${a.archdeacon}, ${a.headquarters}` })),
    ...news.map((n) => ({ title: n.headline, href: `/news/${n.slug}`, kind: 'News', detail: longDate(n.date) })),
    ...sermons.map((s) => ({ title: s.title, href: `/sermons/${s.id}`, kind: 'Sermon', detail: `${s.scripture}, ${s.preacher}` })),
    ...events.map((e) => ({ title: e.title, href: `/events/${e.id}`, kind: 'Event', detail: `${longDate(e.date)}, ${e.location}` })),
  ];
}
