import JsonLd from '@/components/seo/JsonLd';
import { CONFIRMED, ORG_ID, absolute, buildMetadata, snippet } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import { getNews, getNewsArticle } from '@/lib/api';
import { longDate } from '@/lib/format';

/** Unknown ids are a real 404, not a streamed page with status 200. */
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getNews()).map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const a = await getNewsArticle(params.slug);
  if (!a) return {};
  return buildMetadata({ title: a.headline, description: snippet(a.summary), path: `/news/${a.slug}`, image: a.image, type: 'article', noindex: !CONFIRMED.news });
}

export default async function ArticlePage({ params }: { params: { slug: string } }) {
  const a = await getNewsArticle(params.slug);
  if (!a) notFound();
  return (
    <>
      <PageHeader path={`/news/${a.slug}`} title={a.headline} intro={`${longDate(a.date)}, ${a.author}`} crumbs={[{ label: 'News', href: '/news' }, { label: a.category }]} />
      {CONFIRMED.news && (
        <JsonLd data={{
          '@context': 'https://schema.org', '@type': 'Article', headline: a.headline, description: a.summary, datePublished: a.date,
          image: absolute(a.image ?? '/images/og.png'), author: { '@type': 'Organization', name: a.author }, publisher: { '@id': ORG_ID },
          mainEntityOfPage: absolute(`/news/${a.slug}`),
        }} />
      )}
      <article className="section">
        <div className="wrap max-w-3xl">
          <p className="font-display text-2xl leading-relaxed">{a.body}</p>
          <Link href="/news" className="link mt-10 inline-block">All news</Link>
        </div>
      </article>
    </>
  );
}
