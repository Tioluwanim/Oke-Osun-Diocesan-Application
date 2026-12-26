import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import { getGroups } from '@/lib/api';

export const metadata: Metadata = pageMetadata('/groups/womens-organization');

export default async function WomensOrganizationPage() {
  const children = (await getGroups()).filter((g) => g.parentSlug === 'womens-organization');
  return (
    <>
      <PageHeader path="/groups/womens-organization" title="Women's Organization" intro="Ministries serving women across the Diocese." slot="ministries.header" crumbs={[{ label: 'Groups', href: '/groups' }, { label: "Women's Organization" }]} />
      <section className="section">
        <ul className="wrap rows">
          {children.map((g) => (
            <li key={g.slug}>
              <Link href={`/groups/womens-organization/${g.slug}`} className="group grid gap-2 py-8 md:grid-cols-2 md:items-baseline">
                <h2 className="text-3xl group-hover:text-crimson">{g.name}</h2>
                <p className="lead">{g.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
