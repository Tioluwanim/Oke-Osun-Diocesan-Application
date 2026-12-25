import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import LiveStreamEmbed from '@/components/forms/LiveStreamEmbed';
import EmptyState from '@/components/ui/EmptyState';
import { getSermon, getSermons } from '@/lib/api';
import { longDate } from '@/lib/format';

export async function generateStaticParams() {
  return (await getSermons()).map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  return { title: (await getSermon(params.id))?.title ?? 'Sermon' };
}

export default async function SermonPage({ params }: { params: { id: string } }) {
  const s = await getSermon(params.id);
  if (!s) notFound();
  return (
    <>
      <PageHeader title={s.title} intro={`${s.scripture}. ${s.preacher}, ${longDate(s.date)}.`} crumbs={[{ label: 'Sermons', href: '/sermons' }, { label: s.title }]} />
      <section className="section">
        <div className="wrap max-w-4xl">
          {s.youtubeId ? <LiveStreamEmbed youtubeId={s.youtubeId} title={s.title} />
            : s.audioUrl ? <audio controls className="w-full" src={s.audioUrl} />
            : <EmptyState title="No recording yet" message="The audio or video for this sermon has not been uploaded." />}
          <p className="mt-8 font-display text-2xl leading-relaxed">{s.description}</p>
          {s.downloadUrl && <a href={s.downloadUrl} className="btn btn-line mt-8">Download</a>}
          <p className="mt-10"><Link href="/sermons" className="link">All sermons</Link></p>
        </div>
      </section>
    </>
  );
}
