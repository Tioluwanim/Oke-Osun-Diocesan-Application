import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import PageHeader from '@/components/ui/PageHeader';
import Notice from '@/components/ui/Notice';

export const metadata: Metadata = pageMetadata('/institutions');

const INSTITUTIONS = [
  { name: 'Diocesan Nursery & Primary School', type: 'Education' },
  { name: 'Diocesan Grammar School', type: 'Education' },
  { name: 'Diocesan Health Centre', type: 'Healthcare' },
];

export default function InstitutionsPage() {
  return (
    <>
      <PageHeader path="/institutions" title="Institutions" intro="Schools, health and other diocesan institutions." crumbs={[{ label: 'Institutions' }]} />
      <section className="section">
        <div className="wrap">
          <ul className="rows">
            {INSTITUTIONS.map((i) => (
              <li key={i.name} className="flex flex-wrap items-baseline justify-between gap-3 py-8"><h2 className="text-3xl">{i.name}</h2><p className="font-bold text-teal">{i.type}</p></li>
            ))}
          </ul>
          <div className="mt-10"><Notice>Official names, locations and contact details are awaiting confirmation from the Diocese.</Notice></div>
        </div>
      </section>
    </>
  );
}
