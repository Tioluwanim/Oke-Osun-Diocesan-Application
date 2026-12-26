import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import { getGroups } from '@/lib/api';

export const metadata: Metadata = pageMetadata('/groups');

export default async function GroupsPage() {
  const top = (await getGroups()).filter((g) => !g.parentSlug);
  return (
    <>
      <PageHeader path="/groups" title="Groups" intro="Fellowships and organisations across the Diocese." crumbs={[{ label: 'Groups' }]} />
      <div className="grid md:grid-cols-2">
        {top.map((g, i) => (
          <Link key={g.slug} href={`/groups/${g.slug}`} className={`flex min-h-[22rem] flex-col justify-end p-8 sm:p-14 ${i % 2 ? 'on-dark bg-crimson text-white' : 'bg-turquoise text-night'}`}>
            <h2>{g.name}</h2>
            <p className="mt-3 max-w-md text-lg">{g.description}</p>
            <span className="mt-6 font-bold underline underline-offset-4">Visit this group</span>
          </Link>
        ))}
      </div>
    </>
  );
}
