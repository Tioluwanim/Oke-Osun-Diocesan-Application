import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import { getNews, getNewsArticle } from '@/lib/api';
import { longDate } from '@/lib/format';

export async function generateStaticParams() {
  return (await getNews()).map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  return { title: (await getNewsArticle(params.slug))?.headline ?? 'News' };
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const a = await getNewsArticle(params.slug);
  if (!a) notFound();
  return (
    <>
      <PageHeader title={a.headline} intro={`${longDate(a.date)}, ${a.author}`} crumbs={[{ label: 'News', href: '/news' }, { label: a.category }]} />
      <article className="section">
        <div className="wrap max-w-3xl">
          <p className="font-display text-2xl leading-relaxed">{a.body}</p>
          <Link href="/news" className="link mt-10 inline-block">All news</Link>
        </div>
      </article>
    </>
  );
}
