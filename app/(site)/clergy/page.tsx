import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import { getClergy } from '@/lib/api';

export const metadata: Metadata = pageMetadata('/clergy');

export default async function ClergyPage() {
  const clergy = await getClergy();
  return (
    <>
      <PageHeader path="/clergy" title="Clergy directory" intro="Clergy serving across the Diocese." crumbs={[{ label: 'Clergy' }]} />
      <section className="section">
        <div className="wrap">
          {clergy.length === 0 ? <EmptyState title="The directory is being prepared" message="Clergy will be listed once the Diocesan Secretariat confirms the records." /> : (
            <ul className="rows mt-10">
              {clergy.map((m) => (
                <li key={m.id} className="grid gap-2 py-6 md:grid-cols-[2fr_1fr_2fr] md:items-center">
                  <h2 className="text-2xl">{m.name}</h2>
                  <p className="font-bold text-crimson">{m.title}</p>
                  <p className="text-muted">{m.parish}, {m.archdeaconry}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
