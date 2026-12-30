import { buildMetadata, snippet } from '@/lib/seo';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/ui/PageHeader';
import Notice from '@/components/ui/Notice';
import { SITE } from '@/lib/site';
import { getProgram, getPrograms } from '@/lib/api';
import { longDate } from '@/lib/format';

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getPrograms()).flatMap((p) => Array.from(new Set([p.id, p.slug])).map((id) => ({ id })));
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const p = await getProgram(params.id);
  if (!p) return {};
  return buildMetadata({ title: `${p.title}: programme`, description: snippet(`${longDate(p.date)}, ${p.location}. ${p.description}`), path: `/programs/${p.id}`, image: p.image });
}

export default async function ProgramPage({ params }: { params: { id: string } }) {
  const p = await getProgram(params.id);
  if (!p) notFound();

  return (
    <>
      <PageHeader path={`/programs/${p.id}`} title={p.title} intro={`${longDate(p.date)}, ${p.location}`} crumbs={[{ label: 'Events', href: '/events' }, { label: p.title }]} />
      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-2">
          <div>
            <p className="lead">{p.description}</p>
            <dl className="rows mt-8">
              {[['Who can attend', p.eligibility], ...(p.fee ? [['Fee', p.fee]] : [])].map(([k, v]) => (
                <div key={k} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr]"><dt className="text-muted">{k}</dt><dd className="font-bold">{v}</dd></div>
              ))}
            </dl>
            <h2 className="mt-12 text-3xl">Schedule</h2>
            <ol className="mt-6 border-l-2 border-crimson">
              {p.schedule.map((s) => (
                <li key={s.time} className="pb-6 pl-6"><p className="font-bold text-crimson">{s.time}</p><p>{s.activity}</p></li>
              ))}
            </ol>
          </div>
          <div>
            <Notice title="Online registration is not available">
              For details or to register, contact the Diocesan Secretariat on <a className="link" href={`tel:${SITE.phone.replace(/\s/g, '')}`}>{SITE.phone}</a> or at <a className="link" href={`mailto:${SITE.email}`}>{SITE.email}</a>.
            </Notice>
          </div>
        </div>
      </section>
    </>
  );
}
