/** One event, as the public page and the staff preview both show it. */
import Link from 'next/link';
import Img from '@/components/media/Img';
import Notice from '@/components/ui/Notice';
import EventRows from '@/components/ui/EventRows';
import ShareButton from '@/components/media/ShareButton';
import { Photographs, Videos } from './EventGallery';
import { isOver } from '@/lib/events/schema';
import { longDate, today } from '@/lib/format';
import { eventMedia, type MediaItem } from '@/lib/media';
import type { Event, Participant } from '@/types';

const ROLE: Record<Participant['role'], string> = { bishop: 'Diocesan Bishop', preacher: 'Guest Preacher', artist: 'Guest Artist', other: 'Also taking part' };

const span = (from: string, to?: string) => (to && to !== from ? `${longDate(from)} to ${longDate(to)}` : longDate(from));

export default function EventView({ event: e, media, related = [] }: { event: Event; media: MediaItem[]; related?: Event[] }) {
  const over = isOver(e);
  const cancelled = e.eventStatus === 'cancelled';
  const { photos, videos } = eventMedia(media, e.id);
  const record = over && (e.featured || e.participants?.length);
  const notice = cancelled ? 'This event has been cancelled.'
    : e.eventStatus === 'postponed' ? 'This event has been postponed. A new date has not been announced.'
    : over ? 'This event has taken place. This page is its record in the diocesan archive.'
    : e.date <= today() ? 'This event is happening now.'
    : e.eventStatus === 'rescheduled' && e.previousStartDate ? `This event has moved from ${longDate(e.previousStartDate)}.`
    : e.eventStatus === 'movedOnline' ? 'This event has moved online.' : '';
  const facts = [
    ['Date', span(e.date, e.endDate)],
    ['Time', [e.time, e.endTime].filter(Boolean).join(' to ')],
    ['Venue', [e.location, e.address].filter(Boolean).join(', ')],
    ['Organiser', e.organizer],
    ['Ministering', e.participants?.length ? '' : e.performers?.map((p) => p.name).join(', ')],
    ['Admission', e.admission === 'free' ? 'Free' : e.admission === 'paid' && e.price !== undefined ? `₦${e.price.toLocaleString('en-NG')}` : ''],
  ].filter(([, v]) => v);

  return (
    <>
      <section className="section">
        <div className={`wrap grid gap-12 ${e.image ? 'lg:grid-cols-[2fr_3fr] lg:items-start' : ''}`}>
          {e.image && (
            // The whole poster, never cropped: its wording matters.
            <Img src={e.image} alt={`Poster for ${e.title}`} width={900} height={1100} priority sizes="(max-width: 1024px) 100vw, 480px" className="h-auto w-full max-w-lg justify-self-center" />
          )}
          <div className={e.image ? '' : 'max-w-3xl'}>
            {notice && <div className="mb-8"><Notice>{notice}</Notice></div>}
            {e.theme && <h2 className="[font-size:clamp(2.25rem,5vw,4rem)] leading-[1.05] text-crimson">{e.theme}</h2>}
            {e.scripture && <p className="mt-2 font-display text-2xl">{e.scripture}</p>}
            {e.description && <p className="mt-6 text-lg leading-relaxed">{e.description}</p>}
            <dl className="rows mt-8">
              {facts.map(([k, v]) => (
                <div key={k} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr]"><dt className="text-muted">{k}</dt><dd className="font-bold">{v}</dd></div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              {!over && !cancelled && e.registrationUrl && <Link href={e.registrationUrl} className="btn btn-crimson">Register</Link>}
              {!over && !cancelled && e.onlineUrl && <a href={e.onlineUrl} className="btn btn-line" target="_blank" rel="noopener noreferrer">Join online</a>}
              <ShareButton title={e.title} className="btn btn-line" />
              <a href={`https://wa.me/?text=${encodeURIComponent(`${e.title} https://www.dioceseofokeosun.org/events/${e.id}`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-line">Share on WhatsApp</a>
            </div>
          </div>
        </div>
      </section>

      {!!e.participants?.length && (
        <section className="section bg-paper">
          <div className="wrap">
            <h2>Ministers</h2>
            <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {e.participants.map((p) => (
                <li key={p.name} className={`border-t-4 pt-5 ${p.role === 'bishop' ? 'border-crimson' : 'border-night/25'}`}>
                  {p.photo && <div className="arch relative mb-5 aspect-[4/5] w-full max-w-60"><Img src={p.photo} alt={p.name} fill sizes="240px" className="object-cover object-top" /></div>}
                  <p className="font-bold text-crimson">{ROLE[p.role]}</p>
                  <h3 className="mt-1">{p.name}</h3>
                  {p.detail && <p className="text-muted">{p.detail}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {!!e.programme?.length && (
        <section className="section">
          <div className="wrap">
            <h2>Programme</h2>
            <ol className="rows mt-8">
              {e.programme.map((p) => (
                <li key={`${p.date}${p.title}`} className={`grid gap-1 py-5 md:grid-cols-[2fr_3fr] md:gap-8 ${p.date === e.date ? 'border-l-4 border-crimson pl-4' : ''}`}>
                  <p className="font-bold">{span(p.date, p.endDate)}{p.time && <span className="block font-normal text-muted">{p.time}</span>}</p>
                  <p className="font-display text-2xl leading-tight">{p.title}{p.venue && <span className="mt-1 block font-sans text-base text-muted">{p.venue}</span>}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {(photos.length > 0 || record) && (
        <section id="photographs" className="section scroll-mt-20 bg-paper">
          <div className="wrap">
            <h2>Photographs</h2>
            {photos.length ? <Photographs photos={photos} /> : <p className="lead mt-4">Photographs from this event have not been published yet.</p>}
          </div>
        </section>
      )}
      {(videos.length > 0 || record) && (
        <section id="videos" className="section scroll-mt-20">
          <div className="wrap">
            <h2>Videos and recordings</h2>
            {videos.length ? <Videos videos={videos} /> : <p className="lead mt-4">No recording from this event has been published yet.</p>}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="section border-t border-line">
          <div className="wrap grid gap-6 lg:grid-cols-[1fr_3fr]">
            <h2 className="text-3xl">More from the Diocese</h2>
            <EventRows events={related} />
          </div>
        </section>
      )}
    </>
  );
}
