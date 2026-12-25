import type { Metadata } from 'next';
import PageHeader from '@/components/ui/PageHeader';
import ArchdeaconryList from '@/components/ui/ArchdeaconryList';
import { getArchdeaconries } from '@/lib/api';

export const metadata: Metadata = { title: 'Archdeaconries' };

export default async function ArchdeaconriesPage() {
  const list = await getArchdeaconries();
  return (
    <>
      <PageHeader title="Archdeaconries" intro="The archdeaconries that make up our Diocese." crumbs={[{ label: 'Archdeaconries' }]} />
      <section className="section">
        <div className="wrap">
          <ArchdeaconryList list={list} />
        </div>
      </section>
    </>
  );
}
