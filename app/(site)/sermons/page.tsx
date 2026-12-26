import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import { getSermons } from '@/lib/api';
import { longDate } from '@/lib/format';

export const metadata: Metadata = pageMetadata('/sermons');

export default async function SermonsPage() {
  const sermons = await getSermons();
  return (
    <>
      <PageHeader path="/sermons" title="Sermons" intro="Messages from across the Diocese." crumbs={[{ label: 'Sermons' }]} />
      <section className="section">
        <div className="wrap">
          {sermons.length === 0 ? <EmptyState title="No sermons have been published yet" /> : (
            <ul className="rows">
              {sermons.map((s) => (
                <li key={s.id}>
                  <Link href={`/sermons/${s.id}`} className="group grid gap-3 py-8 md:grid-cols-[1fr_2fr] md:gap-10">
                    <p className="font-display text-3xl text-teal">{s.scripture}</p>
                    <div>
                      <h2 className="text-3xl group-hover:text-crimson">{s.title}</h2>
                      <p className="mt-1 text-muted">{s.preacher}, {longDate(s.date)}</p>
                      <p className="mt-3">{s.description}</p>
                    </div>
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
