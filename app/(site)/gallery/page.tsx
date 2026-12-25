import type { Metadata } from 'next';
import PageHeader from '@/components/ui/PageHeader';
import GalleryGrid from '@/components/media/GalleryGrid';

export const metadata: Metadata = { title: 'Gallery' };

export default function GalleryPage() {
  return (
    <>
      <PageHeader title="Gallery" intro="The life and ministry of the Diocese in pictures." crumbs={[{ label: 'Gallery' }]} />
      <section className="section"><div className="wrap"><GalleryGrid /></div></section>
    </>
  );
}
