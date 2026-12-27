import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import { getNews } from '@/lib/api';
import { longDate } from '@/lib/format';

export const metadata: Metadata = pageMetadata('/news');

export const revalidate = 60;

export default async function NewsPage() {
  const [lead, ...rest] = await getNews();
  return (
    <>
      <PageHeader path="/news" title="News" intro="Announcements and updates from across the Diocese." crumbs={[{ label: 'News' }]} />
      <section className="section">
        <div className="wrap">
          {!lead ? <EmptyState title="No news has been published yet" /> : (
            <div className="grid gap-14 lg:grid-cols-[3fr_2fr]">
              <article className="border-t-4 border-crimson pt-6">
                <p className="text-muted">{lead.category}, {longDate(lead.date)}</p>
                <h2 className="mt-3 [font-size:clamp(2.25rem,4.5vw,4rem)]"><Link href={`/news/${lead.slug}`} className="hover:text-crimson">{lead.headline}</Link></h2>
                <p className="lead mt-5">{lead.summary}</p>
                <Link href={`/news/${lead.slug}`} className="btn btn-crimson mt-8">Read the story</Link>
              </article>
              <ul className="rows self-start">
                {rest.map((n) => (
                  <li key={n.id} className="py-6">
                    <p className="text-sm text-muted">{n.category}, {longDate(n.date)}</p>
                    <h3 className="mt-2"><Link href={`/news/${n.slug}`} className="hover:text-crimson">{n.headline}</Link></h3>
                    <p className="mt-2 text-muted">{n.summary}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
