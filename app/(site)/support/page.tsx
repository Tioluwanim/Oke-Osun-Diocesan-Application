import type { Metadata } from 'next';
import PageHeader from '@/components/ui/PageHeader';
import GivingPanel from '@/components/forms/DonateWidget';

export const metadata: Metadata = { title: 'Support the Diocese' };

const CAUSES = [
  ['Tithes', "Faithfully support God's work through your tithe."],
  ['Thanksgiving offerings', "Express gratitude for God's goodness and faithfulness."],
  ['Mission support', 'Help spread the Gospel through evangelism and church planting.'],
  ['Education fund', 'Support diocesan schools, scholarships and Christian education.'],
  ['Building projects', 'Support Diocese development and upcoming church buildings.'],
  ['Welfare ministry', 'Provide assistance to widows, orphans and families in need.'],
];

export default function SupportPage() {
  return (
    <>
      <PageHeader title="Partner in God's mission" intro="Support the Diocese in advancing the Gospel of Jesus Christ." crumbs={[{ label: 'Support' }]} />
      <section className="section">
        <div className="wrap grid gap-14 lg:grid-cols-[3fr_2fr]">
          <div>
            <p className="lead">Oke-Osun Diocese is committed to proclaiming the Gospel, strengthening our churches, supporting clergy, raising future leaders, caring for the vulnerable, and transforming communities through the love of Christ.</p>
            <dl className="rows mt-10">
              {CAUSES.map(([t, d]) => (
                <div key={t} className="py-5"><dt className="font-display text-2xl">{t}</dt><dd className="text-muted">{d}</dd></div>
              ))}
            </dl>
          </div>
          <GivingPanel />
        </div>
      </section>
    </>
  );
}
