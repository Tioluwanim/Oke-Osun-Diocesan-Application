import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import LiveStage from '@/components/live/LiveStage';
import EmptyState from '@/components/ui/EmptyState';
import { getBroadcast } from '@/lib/live/server';
import { getSermons } from '@/lib/api';
import { longDate } from '@/lib/format';

export const metadata: Metadata = { title: 'Watch live', description: 'Live services and recent recordings from the Diocese of Oke-Osun.' };
export const revalidate = 60;

export default async function LivePage() {
  const [{ broadcast, confirmedLive, recordings }, sermons] = await Promise.all([getBroadcast(), getSermons()]);
  return (
    <>
      <LiveStage published={broadcast} confirmedLive={confirmedLive} />

      {recordings.length > 0 && (
        <section className="section bg-paper">
          <div className="wrap">
            <h2>Previous broadcasts</h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recordings.slice(0, 6).map((r) => (
                <li key={r.videoId}>
                  <a href={`https://www.youtube.com/watch?v=${r.videoId}`} target="_blank" rel="noopener noreferrer" className="zoom group block">
                    <span className="relative block aspect-video overflow-hidden bg-night">{r.thumbnail && <Image src={r.thumbnail} alt="" fill unoptimized sizes="420px" className="object-cover" />}</span>
                    <span className="mt-3 block font-display text-xl group-hover:text-crimson">{r.title}</span>
                    <span className="text-sm text-muted">{longDate(r.date)}, on YouTube</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2>Recent sermons</h2>
            <Link href="/sermons" className="link mt-5 inline-block">All sermons</Link>
          </div>
          {sermons.length === 0 ? <EmptyState title="No sermons yet" /> : (
            <ul className="rows">
              {sermons.slice(0, 4).map((s) => (
                <li key={s.id}>
                  <Link href={`/sermons/${s.id}`} className="row-link group block py-5">
                    <span className="block font-display text-2xl group-hover:text-crimson">{s.title}</span>
                    <span className="text-muted">{s.preacher}, {s.scripture}, {longDate(s.date)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
