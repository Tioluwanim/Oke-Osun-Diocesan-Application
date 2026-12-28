/** Celebrations the Diocese keeps, and past events that have photographs or recordings. */
import Link from 'next/link';
import Img from '@/components/media/Img';
import { eventMedia, thumbnail, type MediaItem } from '@/lib/media';
import { longDate } from '@/lib/format';
import type { Event } from '@/types';

const count = (n: number, one: string) => (n ? `${n} ${one}${n > 1 ? 's' : ''}` : '');

export default function EventArchive({ events, media }: { events: Event[]; media: MediaItem[] }) {
  const kept = events
    .map((event) => ({ event, ...eventMedia(media, event.id) }))
    .filter(({ event, photos, videos }) => event.featured || photos.length || videos.length)
    .slice(0, 9);
  if (!kept.length) return null;

  return (
    <section id="celebrations" className="section scroll-mt-20 bg-paper">
      <div className="wrap">
        <h2>Celebrations from the archive</h2>
        <ul className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {kept.map(({ event: e, photos, videos }) => {
            const picture = photos.find((p) => p.featured) ?? photos[0];
            const src = picture?.url ?? e.image ?? (videos[0] && thumbnail(videos[0]));
            return (
              <li key={e.id}>
                <Link href={`/events/${e.id}`} className="group block">
                  <span className="on-dark relative block aspect-[4/3] overflow-hidden bg-night text-white">
                    {src
                      ? <Img src={src} alt={picture?.alt ?? ''} fill sizes="(max-width: 768px) 100vw, 400px" className={`transition-transform duration-500 group-hover:scale-105 ${picture || videos.length ? 'object-cover' : 'object-contain'}`} />
                      : <span className="absolute inset-0 flex items-end p-6 font-display text-3xl leading-tight">{e.theme ?? e.title}</span>}
                  </span>
                  <span className="mt-4 block font-display text-2xl leading-tight group-hover:text-crimson">{e.title}</span>
                  <span className="block text-muted">{longDate(e.date)}</span>
                  {(photos.length > 0 || videos.length > 0) && <span className="block text-sm font-bold text-crimson">{[count(photos.length, 'photograph'), count(videos.length, 'video')].filter(Boolean).join(', ')}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
