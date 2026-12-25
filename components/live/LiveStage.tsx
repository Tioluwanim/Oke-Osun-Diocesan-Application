'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import YouTubePlayer from '@/components/media/YouTubePlayer';
import ShareButton from '@/components/media/ShareButton';
import { parseYouTube, safeYouTubeLink } from '@/lib/live/youtube';
import { useCms } from '@/lib/cms/store';
import { SITE } from '@/lib/site';
import type { Broadcast } from '@/lib/live/types';

const when = (v: string) => (v ? new Date(`${v}:00+01:00`).toLocaleString('en-GB', { timeZone: 'Africa/Lagos', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true }) : '');

export default function LiveStage({ published, confirmedLive }: { published: Broadcast; confirmedLive: boolean }) {
  const router = useRouter();
  const preview = useCms().broadcast;
  const b = preview ?? published;
  const source = parseYouTube(b.url);
  const link = safeYouTubeLink(b.url);
  const showPlayer = !!source && b.status !== 'offline';
  const live = !preview && confirmedLive;

  // Pick up a broadcast that starts while the page is open.
  useEffect(() => {
    const timer = setInterval(() => document.visibilityState === 'visible' && router.refresh(), 60_000);
    return () => clearInterval(timer);
  }, [router]);

  const badge = live ? 'Live now' : b.status === 'upcoming' ? 'Coming up' : b.status === 'live' ? (preview ? 'Marked live in preview' : 'Broadcast') : 'Off air';

  return (
    <section className="on-dark bg-night pb-14 text-white">
      {preview && <p role="note" className="bg-gold px-4 py-2 text-center text-sm font-bold text-night">Demo preview from the content desk, visible only in this browser. Visitors do not see it.</p>}
      <div className="wrap pt-8 sm:pt-12">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-1.5 text-sm font-bold">
          {live && <span aria-hidden="true" className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#ff3347]" />}
          {badge}
        </p>

        <div className="-mx-5 shadow-[0_40px_90px_-30px_rgba(240,189,39,0.25)] sm:mx-0">
          {showPlayer ? (
            <YouTubePlayer source={source} title={b.title || 'Diocesan broadcast'} />
          ) : (
            <div className="relative flex min-h-[18rem] flex-col items-center justify-center overflow-hidden bg-crimson-deep p-6 text-center sm:aspect-video lg:aspect-[21/9]">
              {b.thumbnail && <Image src={b.thumbnail} alt="" fill unoptimized={b.thumbnail.startsWith('data:')} sizes="(max-width: 1300px) 100vw, 1300px" className="object-cover opacity-30" />}
              <div className="relative">
                <Image src="/images/crest.png" alt="" width={80} height={94} className="mx-auto h-20 w-auto sm:h-28" />
                <p className="mt-5 font-display text-3xl sm:text-5xl">{b.status === 'upcoming' ? 'We will be with you shortly' : 'No broadcast right now'}</p>
                <p className="mx-auto mt-3 max-w-md text-white/80">{b.status === 'upcoming' && b.startsAt ? `Starts ${when(b.startsAt)}, Nigerian time.` : 'When the Diocese goes live, the service will appear here.'}</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link href="/sermons" className="btn btn-gold btn-sm">Hear recent sermons</Link>
                  {link && <a href={link} target="_blank" rel="noopener noreferrer" className="btn btn-line btn-sm">Watch on YouTube</a>}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[2fr_1fr]">
          <div>
            <h1 className="[font-size:clamp(2rem,4vw,3.5rem)]">{b.status !== 'offline' && b.title ? b.title : 'Watch live'}</h1>
            {b.status !== 'offline' && b.startsAt && <p className="mt-2 text-turquoise">{when(b.startsAt)}</p>}
            <p className="mt-4 max-w-2xl text-white/75">{(b.status !== 'offline' && b.description) || 'Services and special occasions of the Diocese of Oke-Osun.'}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ShareButton title={b.title || 'Diocese of Oke-Osun live'} />
              {showPlayer && link && <a href={link} target="_blank" rel="noopener noreferrer" className="btn btn-line btn-sm">Watch on YouTube</a>}
              <Link href="/support?category=sunday-offering" className="btn btn-gold btn-sm">Give your offering</Link>
            </div>
          </div>
          <aside className="border-t border-white/15 pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <h2 className="text-2xl">Next broadcast</h2>
            {b.nextTitle && b.nextStartsAt > new Date(Date.now() + 3600_000).toISOString().slice(0, 16)
              ? <p className="mt-3"><strong>{b.nextTitle}</strong><span className="block text-turquoise">{when(b.nextStartsAt)}</span></p>
              : <p className="mt-3 text-white/70">No broadcast has been scheduled yet.</p>}
            <h3 className="mt-8 text-xl">Worship with us in person</h3>
            <ul className="mt-2 text-white/75">{SITE.serviceTimes.map(([n, t]) => <li key={n}>{n}, {t}</li>)}</ul>
          </aside>
        </div>
      </div>
    </section>
  );
}
