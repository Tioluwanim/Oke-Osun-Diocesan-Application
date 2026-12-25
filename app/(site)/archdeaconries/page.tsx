import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import EmptyState from '@/components/ui/EmptyState';
import { getArchdeaconries } from '@/lib/api';

export const metadata: Metadata = { title: 'Archdeaconries' };

export default async function ArchdeaconriesPage() {
  const list = await getArchdeaconries();
  return (
    <>
      <PageHeader title="Archdeaconries" intro="The archdeaconries that make up our Diocese." crumbs={[{ label: 'Archdeaconries' }]} />
      <section className="section">
        <div className="wrap">
          {list.length === 0 ? <EmptyState title="No archdeaconries listed yet" /> : (
            <ul className="rows">
              {list.map((a) => (
                <li key={a.id}>
                  <Link href={`/archdeaconries/${a.slug}`} className="group grid gap-2 py-7 md:grid-cols-[1.3fr_1.7fr_auto] md:items-center md:gap-8">
                    <h2 className="text-3xl group-hover:text-crimson">{a.name.replace(' Archdeaconry', '')}</h2>
                    <p><strong>{a.archdeacon}</strong><span className="block text-muted">{a.headquarters}</span></p>
                    <p className="text-muted md:w-28 md:text-right">{a.parishCount} parishes</p>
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
