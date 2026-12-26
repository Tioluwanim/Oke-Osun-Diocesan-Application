import Link from 'next/link';
import PageHeader from './PageHeader';
import { getGroups } from '@/lib/api';

/** Shared layout for a single fellowship or organisation. */
export default async function GroupPage({ slug }: { slug: string }) {
  const groups = await getGroups();
  const group = groups.find((g) => g.slug === slug)!;
  const parent = groups.find((g) => g.slug === group.parentSlug);
  const siblings = groups.filter((g) => g.slug !== slug && g.parentSlug === group.parentSlug);
  const href = (g: (typeof groups)[number]) => (g.parentSlug ? `/groups/${g.parentSlug}/${g.slug}` : `/groups/${g.slug}`);

  return (
    <>
      <PageHeader path={href(group)} title={group.name} crumbs={[{ label: 'Groups', href: '/groups' }, ...(parent ? [{ label: parent.name, href: href(parent) }] : []), { label: group.name }]} />
      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-[3fr_2fr]">
          <div>
            <p className="font-display text-3xl leading-snug sm:text-4xl">{group.description}</p>
            {group.meetingInfo && <p className="lead mt-6">{group.meetingInfo}</p>}
            <Link href="/contact" className="btn btn-crimson mt-10">Ask about joining</Link>
          </div>
          <div>
            <h2 className="text-2xl">{parent ? `Also in ${parent.name}` : 'Other groups'}</h2>
            <ul className="rows mt-4">
              {siblings.map((s) => <li key={s.slug}><Link href={href(s)} className="block py-4 font-bold hover:text-crimson">{s.name}</Link></li>)}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
