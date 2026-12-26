import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import PageHeader from '@/components/ui/PageHeader';
import { SITE } from '@/lib/site';

export const metadata: Metadata = pageMetadata('/resources');

const RESOURCES = ['Book of Common Prayer', 'Diocesan Constitution', 'Sunday School Manual'];

export default function ResourcesPage() {
  return (
    <>
      <PageHeader path="/resources" title="Resources" intro="Documents from the Diocese. Downloads are not yet online, so request a copy from the Secretariat." crumbs={[{ label: 'Resources' }]} />
      <section className="section">
        <ul className="wrap rows">
          {RESOURCES.map((r) => (
            <li key={r} className="flex flex-wrap items-center justify-between gap-4 py-7">
              <h2 className="text-3xl">{r}</h2>
              <a href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Request: ${r}`)}`} className="btn btn-line">Request a copy</a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
