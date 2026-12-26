import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import PageHeader from '@/components/ui/PageHeader';
import MailForm from '@/components/forms/MailForm';

export const metadata: Metadata = pageMetadata('/ministries');

const MINISTRIES = [
  ['Women Ministry', 'Empowering women through prayer, fellowship, discipleship and compassionate service.'],
  ["Girls' Guild", 'Helping young girls grow in faith, character, confidence and service.'],
  ['Boys Brigade', 'Developing discipline, leadership, Christian character and practical skills.'],
  ['Youth Ministry', 'Equipping young people to follow Christ and become positive kingdom leaders.'],
  ['Men Ministry', 'Building godly men through fellowship, prayer, leadership and responsible service.'],
  ['Children Ministry', "Creating a joyful environment where children learn God's Word and grow in faith."],
  ['Choir Ministry', 'Using music and worship to glorify God and lead His people into joyful praise.'],
  ['Evangelism Ministry', 'Sharing the Gospel, reaching communities and making disciples for Christ.'],
];

export default function MinistriesPage() {
  return (
    <>
      <PageHeader path="/ministries" title="Many gifts, one mission" intro="Opportunities for children, young people and adults to worship, grow, serve and share the love of Christ." slot="ministries.header" crumbs={[{ label: 'Ministries' }]} />
      <section className="section">
        <ul className="wrap grid gap-x-16 md:grid-cols-2">
          {MINISTRIES.map(([name, blurb]) => (
            <li key={name} className="border-t-2 border-night py-7"><h2 className="text-3xl">{name}</h2><p className="mt-2 text-muted">{blurb}</p></li>
          ))}
        </ul>
      </section>
      <section className="section bg-paper">
        <div className="wrap grid gap-12 lg:grid-cols-2">
          <div>
            <h2>God is still transforming lives</h2>
            <p className="lead mt-5">If a ministry has encouraged your faith or helped you experience God&apos;s love, share your testimony with us.</p>
            <blockquote className="mt-8 border-l-4 border-gold pl-5 font-display text-2xl">“Come and hear, all you who fear God, and I will declare what He has done for my soul.”<footer className="mt-2 font-sans text-base text-muted">Psalm 66:16</footer></blockquote>
          </div>
          <div className="panel p-6 sm:p-8">
            <MailForm subject="Testimony" action="Draft testimony email" fields={[
              { name: 'name', label: 'Your name', required: true },
              { name: 'testimony', label: 'Your testimony', type: 'textarea', required: true },
            ]} />
          </div>
        </div>
      </section>
    </>
  );
}
