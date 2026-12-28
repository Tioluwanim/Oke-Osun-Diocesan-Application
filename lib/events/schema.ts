/**
 * Schema.org Event markup, built only from what the event record actually says. A property
 * with no real source is left out, even though Google then lists it as a suggestion.
 */
import { FULL_NAME, ORG_ID, SITE_ORIGIN, absolute } from '@/lib/seo';
import { today } from '@/lib/format';
import type { Event } from '@/types';

const STATUS = {
  scheduled: 'EventScheduled', postponed: 'EventPostponed', rescheduled: 'EventRescheduled',
  cancelled: 'EventCancelled', movedOnline: 'EventMovedOnline',
} as const;
const MODE = { offline: 'OfflineEventAttendanceMode', online: 'OnlineEventAttendanceMode', mixed: 'MixedEventAttendanceMode' } as const;

/** Places like these name no single venue, so no Event markup can truthfully be given. */
const NO_VENUE = /^(all |diocese-wide|zonal centres|archdeaconry centres)/i;

export const isOver = (e: Event) => (e.endDate || e.date) < today();

/** "2026-05-15" plus "9:00 AM" or "14:30" becomes ISO 8601 in Nigerian time; no time stays a date. */
export function isoDateTime(date: string, time?: string) {
  const m = time?.trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)?$/i);
  if (!m) return date;
  const [, h, min, half] = m;
  const hour = half ? (Number(h) % 12) + (half.toLowerCase() === 'pm' ? 12 : 0) : Number(h);
  return hour < 24 && Number(min) < 60 ? `${date}T${String(hour).padStart(2, '0')}:${min}:00+01:00` : date;
}

export function eventJsonLd(e: Event) {
  const mode = e.attendanceMode ?? 'offline';
  const page = absolute(`/events/${e.id}`);
  const venue = mode !== 'online' && !NO_VENUE.test(e.location);
  const place = venue && e.location && {
    '@type': 'Place', name: e.location,
    address: { '@type': 'PostalAddress', streetAddress: e.address || e.location, addressCountry: 'NG' },
  };
  const online = mode !== 'offline' && e.onlineUrl && { '@type': 'VirtualLocation', url: absolute(e.onlineUrl) };
  const location = place && online ? [place, online] : place || online;
  if (!location) return null;

  const endDate = e.endDate || (e.endTime ? e.date : '');
  const bookable = e.eventStatus !== 'cancelled' && !isOver(e);
  const price = e.admission === 'free' ? 0 : e.admission === 'paid' && e.registrationUrl ? e.price : undefined;
  const ownOrganiser = !e.organizer || e.organizer === 'Diocesan Secretariat' || e.organizer === FULL_NAME;

  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: e.title,
    ...(e.description && { description: e.description }),
    startDate: isoDateTime(e.date, e.time),
    ...(endDate && { endDate: isoDateTime(endDate, e.endTime) }),
    eventStatus: `https://schema.org/${STATUS[e.eventStatus ?? 'scheduled']}`,
    ...(e.eventStatus === 'rescheduled' && e.previousStartDate && { previousStartDate: e.previousStartDate }),
    eventAttendanceMode: `https://schema.org/${MODE[mode]}`,
    location,
    ...(e.image && { image: [absolute(e.image)] }),
    organizer: ownOrganiser ? { '@type': 'Organization', '@id': ORG_ID, name: FULL_NAME, url: SITE_ORIGIN } : { '@type': 'Organization', name: e.organizer, url: SITE_ORIGIN },
    ...(e.performers?.length && { performer: e.performers.map((p) => ({ '@type': p.type, name: p.name })) }),
    ...(e.admission === 'free' && { isAccessibleForFree: true }),
    ...(bookable && price !== undefined && {
      offers: {
        '@type': 'Offer', price, priceCurrency: 'NGN', availability: 'https://schema.org/InStock',
        url: absolute(e.registrationUrl || `/events/${e.id}`),
        ...(e.registrationOpens && { validFrom: e.registrationOpens }),
      },
    }),
    url: page,
  };
}
