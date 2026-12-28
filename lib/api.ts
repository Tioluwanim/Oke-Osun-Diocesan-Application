/**
 * Typed API layer for the Diocese of Oke-Osun website.
 *
 * Every function currently resolves from local fixtures in /data so the UI can be
 * built and demoed without a backend. Each function is written the way it would look
 * once wired to the FastAPI backend (see the commented fetch() call), so swapping the
 * data source later is a one-line change per function, not a UI rewrite.
 */
import { withPoster } from '@/lib/media';
import { events } from '@/data/events';
import { sermons } from '@/data/sermons';
import { news } from '@/data/news';
import { programs } from '@/data/programs';
import { clergy } from '@/data/clergy';
import { dioceses } from '@/data/dioceses';
import { groups } from '@/data/groups';
import { archdeaconries } from '@/data/archdeaconries';
import { publicGet } from '@/lib/backend';
import { getPublicContent } from '@/lib/cms/public';
import type {
  Event, Sermon, NewsArticle, Program, Registration, ClergyMember, Diocese, Group, Archdeaconry,
} from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Simulated network latency so loading states are visible in dev. Set to 0 in production
// once real network calls replace these.
const FIXTURE_DELAY_MS = 0;

async function resolve<T>(value: T): Promise<T> {
  if (FIXTURE_DELAY_MS > 0) {
    await new Promise((r) => setTimeout(r, FIXTURE_DELAY_MS));
  }
  return value;
  // Once the backend is live, functions below become:
  // const res = await fetch(`${API_URL}/events`, { next: { revalidate: 60 } });
  // if (!res.ok) throw new Error('Failed to load events');
  // return res.json();
}

/**
 * The built-in calendar plus events saved in the content desk (or the mobile app) and
 * marked for the website. A saved event whose slug matches a built-in id replaces it.
 */
export async function getEvents(): Promise<Event[]> {
  const data = await publicGet<{ events: any[] }>('/events/?limit=100');
  const saved = data?.events ?? [];
  const replaced = new Set(saved.map((e) => e.slug).filter(Boolean));
  const fromService: Event[] = saved.filter((e) => e.showOnWebsite).map((e) => ({
    id: e.slug || e.id, slug: e.slug || e.id, title: e.title, date: e.date, time: e.time ?? '', location: e.location ?? '',
    description: e.description ?? '', organizer: e.organizer || 'Diocesan Secretariat', image: e.image || undefined,
    registrationRequired: !!e.registrationUrl, registrationUrl: e.registrationUrl || undefined,
    endDate: e.endDate || undefined, endTime: e.endTime || undefined, eventStatus: e.eventStatus || undefined,
    previousStartDate: e.previousStartDate || undefined, attendanceMode: e.attendanceMode || undefined,
    address: e.address || undefined, onlineUrl: e.onlineUrl || undefined, performers: e.performers ?? [],
    admission: e.admission || undefined, price: e.price ?? undefined, registrationOpens: e.registrationOpens || undefined,
    theme: e.theme || undefined, scripture: e.scripture || undefined, participants: e.participants ?? [],
    programme: e.programme ?? [], featured: !!e.featured,
  }));
  // A built-in event's end date can come from its own programme record.
  const fixtures = events.filter((e) => !replaced.has(e.id)).map((e) => {
    const programme = programs.find((p) => e.registrationUrl === `/programs/${p.id}` && p.date === e.date);
    return { ...e, endDate: e.endDate ?? programme?.endDate };
  });
  const { media } = await getPublicContent();
  return [...fromService, ...fixtures].map((e) => withPoster(e, media));
}

export async function getEvent(id: string): Promise<Event | undefined> {
  return (await getEvents()).find((e) => e.id === id || e.slug === id);
}

export async function getSermons(): Promise<Sermon[]> {
  return resolve(sermons);
}

export async function getSermon(id: string): Promise<Sermon | undefined> {
  return resolve(sermons.find((s) => s.id === id));
}

export async function getNews(): Promise<NewsArticle[]> {
  const published = (await getPublicContent()).news.map((n) => ({ ...n, image: n.image || undefined, verified: true }));
  return [...published, ...news];
}

export async function getNewsArticle(slug: string): Promise<NewsArticle | undefined> {
  return (await getNews()).find((n) => n.slug === slug);
}

export async function getPrograms(): Promise<Program[]> {
  return resolve(programs);
}

export async function getProgram(id: string): Promise<Program | undefined> {
  return resolve(programs.find((p) => p.id === id || p.slug === id));
}

export async function submitRegistration(
  data: Omit<Registration, 'id' | 'status' | 'createdAt' | 'qrData'>
): Promise<Registration> {
  // Real implementation: POST to `${API_URL}/registrations` and return the backend record,
  // including server-assigned hostel/room allocation and qrData.
  const registration: Registration = {
    ...data,
    id: `DOS-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
    qrData: `${data.programId}:${data.email}`,
  };
  return resolve(registration);
}

export async function getRegistration(id: string): Promise<Registration | undefined> {
  // Placeholder only — a real lookup requires the backend, since registrations aren't
  // persisted anywhere in the frontend fixtures.
  return resolve(undefined);
}

export async function getDioceseLinks(): Promise<Diocese[]> {
  return resolve(dioceses);
}

export async function getClergy(): Promise<ClergyMember[]> {
  return resolve(clergy);
}

export async function getGroups(): Promise<Group[]> {
  return resolve(groups);
}

export async function getArchdeaconries(): Promise<Archdeaconry[]> {
  return resolve(archdeaconries);
}

export async function getArchdeaconry(slug: string): Promise<Archdeaconry | undefined> {
  return resolve(archdeaconries.find((a) => a.slug === slug));
}
