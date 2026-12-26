import JsonLd from '@/components/seo/JsonLd';
import { CONFIRMED, ORG_ID, buildMetadata, snippet } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import YouTubePlayer from '@/components/media/YouTubePlayer';
import AudioPlayer from '@/components/media/AudioPlayer';
import ShareButton from '@/components/media/ShareButton';
import { getSermon, getSermons } from '@/lib/api';
import { parseYouTube, watchUrl } from '@/lib/live/youtube';
import { longDate } from '@/lib/format';

/** Unknown ids are a real 404, not a streamed page with status 200. */
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getSermons()).map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const s = await getSermon(params.id);
  if (!s) return {};
  return buildMetadata({ title: `${s.title} (${s.scripture})`, description: snippet(`${s.description} Preached by ${s.preacher} on ${longDate(s.date)}.`), path: `/sermons/${s.id}`, image: s.image, noindex: !CONFIRMED.sermons });
}

export default async function SermonPage({ params }: { params: { id: string } }) {
  const s = await getSermon(params.id);
  if (!s) notFound();
  const video = parseYouTube(s.youtubeId || s.videoUrl || '');
  const file = !video && s.videoUrl ? s.videoUrl : '';
  const others = (await getSermons()).filter((o) => o.id !== s.id).slice(0, 3);
  const meta = [['Preacher', s.preacher], ['Scripture', s.scripture], ['Preached', longDate(s.date)], ['Series', s.series], ['Length', s.duration], ['Recording', video || file ? (s.audioUrl ? 'Video and audio' : 'Video') : s.audioUrl ? 'Audio' : 'Not yet uploaded']];

  return (
    <>
      <PageHeader path={`/sermons/${s.id}`} title={s.title} intro={`${s.scripture}. ${s.preacher}.`} crumbs={[{ label: 'Sermons', href: '/sermons' }, { label: s.title }]} />
      {CONFIRMED.sermons && video && 'id' in video && (
        <JsonLd data={{
          '@context': 'https://schema.org', '@type': 'VideoObject', name: s.title, description: s.description, uploadDate: s.date,
          thumbnailUrl: `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`, embedUrl: `https://www.youtube.com/embed/${video.id}`, publisher: { '@id': ORG_ID },
        }} />
      )}
      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-[2fr_1fr]">
          <div className="min-w-0 space-y-6">
            {video && <YouTubePlayer source={video} title={s.title} />}
            {file && <video controls playsInline preload="metadata" src={file} className="aspect-video w-full bg-black" />}
            {s.audioUrl && <AudioPlayer src={s.audioUrl} title={s.title} />}
            {!video && !file && !s.audioUrl && <EmptyState title="No recording yet" message="The audio or video for this sermon has not been uploaded." />}
            <p className="font-display text-2xl leading-relaxed">{s.description}</p>
            <div className="flex flex-wrap gap-3">
              <ShareButton title={s.title} />
              {video && <a href={watchUrl(video)} target="_blank" rel="noopener noreferrer" className="btn btn-line btn-sm">Watch on YouTube</a>}
              {s.downloadUrl && <a href={s.downloadUrl} className="btn btn-line btn-sm">Download</a>}
            </div>
          </div>
          <aside>
            <dl className="rows">
              {meta.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-muted">{k}</dt><dd className="text-right font-bold">{v}</dd></div>
              ))}
            </dl>
            {others.length > 0 && (
              <>
                <h2 className="mt-10 text-2xl">More sermons</h2>
                <ul className="rows mt-4">{others.map((o) => <li key={o.id}><Link href={`/sermons/${o.id}`} className="block py-3 font-bold hover:text-crimson">{o.title}</Link></li>)}</ul>
              </>
            )}
            <Link href="/live" className="link mt-8 inline-block">Watch live</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
