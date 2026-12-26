import { buildMetadata, snippet } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import { getArchdeaconry, getArchdeaconries } from '@/lib/api';

/** Unknown ids are a real 404, not a streamed page with status 200. */
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getArchdeaconries()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const a = await getArchdeaconry(params.slug);
  if (!a) return {};
  return buildMetadata({ title: `${a.name}, Oke-Osun Diocese`, description: snippet(`${a.description} Headquarters: ${a.headquarters}. Archdeacon: ${a.archdeacon}.`), path: `/archdeaconries/${a.slug}` });
}

export default async function ArchdeaconryPage({ params }: { params: { slug: string } }) {
  const a = await getArchdeaconry(params.slug);
  if (!a) notFound();
  return (
    <>
      <PageHeader path={`/archdeaconries/${params.slug}`} title={a.name} intro={a.description} crumbs={[{ label: 'Archdeaconries', href: '/archdeaconries' }, { label: a.name }]} />
      <section className="section">
        <div className="wrap">
          <dl className="rows">
            {[['Archdeacon', a.archdeacon], ['Headquarters', a.headquarters], ['Parishes', String(a.parishCount)]].map(([k, v]) => (
              <div key={k} className="grid gap-1 py-6 md:grid-cols-[1fr_2fr] md:items-baseline"><dt className="text-muted">{k}</dt><dd className="font-display text-3xl">{v}</dd></div>
            ))}
          </dl>
          <Link href="/archdeaconries" className="link mt-10 inline-block">All archdeaconries</Link>
        </div>
      </section>
    </>
  );
}
