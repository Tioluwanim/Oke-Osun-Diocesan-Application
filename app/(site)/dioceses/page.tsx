import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import PageHeader from '@/components/ui/PageHeader';
import DioceseDirectoryList from '@/components/forms/DioceseDirectoryList';
import { getDioceseLinks } from '@/lib/api';

export const metadata: Metadata = pageMetadata('/dioceses');

export default async function DiocesesPage() {
  const dioceses = await getDioceseLinks();
  return (
    <>
      <PageHeader path="/dioceses" title="Other dioceses" intro="Dioceses within the Church of Nigeria." crumbs={[{ label: 'Dioceses' }]} />
      <section className="section"><div className="wrap"><DioceseDirectoryList dioceses={dioceses} /></div></section>
    </>
  );
}
