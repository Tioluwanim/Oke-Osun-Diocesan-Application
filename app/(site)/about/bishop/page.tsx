import Reveal from '@/components/media/Reveal';
import JsonLd from '@/components/seo/JsonLd';
import { BISHOP_ID, ORG_ID, absolute } from '@/lib/seo';
import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import PageHeader from '@/components/ui/PageHeader';
import SiteImage from '@/components/media/SiteImage';

export const metadata: Metadata = pageMetadata('/about/bishop');

const PRIORITIES = [
  ['Church growth', 'Expansion of parishes and mission stations.'],
  ['Evangelism', 'Commitment to spreading the Gospel throughout the Diocese.'],
  ['Education', 'Support for Anglican schools and theological training.'],
  ['Community outreach', 'Healthcare, youth empowerment and humanitarian service.'],
];

export default function BishopPage() {
  return (
    <>
      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'Person', '@id': BISHOP_ID, name: 'Oluwagbemiro Ayodele Fabuluje', honorificPrefix: 'The Rt. Rev.',
        jobTitle: 'Diocesan Bishop of Oke-Osun', url: absolute('/about/bishop'), image: absolute('/images/bishop.png'), worksFor: { '@id': ORG_ID },
      }} />
      <PageHeader path="/about/bishop" title="The Bishop" intro="The Rt. Rev. Oluwagbemiro Ayodele Fabuluje, Diocesan Bishop of Oke-Osun." slot="bishop.header" crumbs={[{ label: 'About', href: '/about' }, { label: 'Bishop' }]} />

      <section className="section">
        <div className="wrap grid gap-12 lg:grid-cols-[2fr_3fr] lg:items-center">
          <Reveal><div data-reveal className="arch relative mx-auto aspect-[4/5] w-full max-w-md"><SiteImage slot="bishop.couple" sizes="(max-width: 1024px) 90vw, 450px" /></div></Reveal>
          <div>
            <h2>A message from the Bishop</h2>
            <p className="mt-6 font-display text-2xl leading-snug">Dear Brothers and Sisters in Christ, it is my joy to welcome you to the official website of the Diocese of Oke-Osun.</p>
            <p className="lead mt-5">Our Diocese remains committed to the proclamation of the saving Gospel of Jesus Christ, the teaching of God&apos;s Holy Word, the celebration of the Sacraments, and the extension of God&apos;s love to all people.</p>
            <p className="lead mt-4">As you explore this website, I pray that you will discover opportunities for worship, fellowship, discipleship, evangelism, and Christian service. May the Lord richly bless you.</p>
            <p className="mt-6 border-l-4 border-gold pl-4 font-bold">The Rt. Rev. Oluwagbemiro Ayodele Fabuluje and Lady Evangelist Lydia Aderinsola Fabuluje</p>
          </div>
        </div>
      </section>

      <section className="section on-dark bg-crimson-deep text-center text-white">
        <div className="wrap">
          <p className="font-display text-4xl sm:text-6xl">Steadfast in faith.<br />Forward in purpose.</p>
          <p className="mt-6 text-white/80">Episcopal motto, from 1 Corinthians 15:58</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Biography</h2>
          <ul className="rows mt-10">
            <li className="grid gap-3 py-8 md:grid-cols-[1fr_2fr]">
              <h3>Early Life &amp; Education</h3>
              <p className="lead">The Rt. Rev. Oluwagbemiro Fabuluje is the son of the late Rt. Rev. Jeremiah Olagbamigbe Fabuluje, who served as Bishop of Kwara until his retirement in 2005 and passed away in 2008. He graduated from Obafemi Awolowo University in 1995 and went on to study at Immanuel College, Ibadan, completing his studies there in 1997.</p>
            </li>
            <li className="grid gap-3 py-8 md:grid-cols-[1fr_2fr]">
              <h3>Ordination &amp; Early Ministry</h3>
              <p className="lead">He was made a deacon in December 1999 at the Cathedral of All Saints, Balogun Agoro, Osogbo. His ministry developed within the Anglican Diocese of Osun, where he went on to serve as Archdeacon and later as Provost before his election to the episcopate.</p>
            </li>
            <li className="grid gap-3 py-8 md:grid-cols-[1fr_2fr]">
              <h3>Episcopal Ministry</h3>
              <p className="lead">He was elected Bishop of Oke-Osun by the Church of Nigeria&apos;s House of Bishops in January 2021, succeeding the late Bishop Foluso Taiwo, who had died in November 2020. The Diocese of Oke-Osun, established in 1993, is one of seventeen dioceses within the Anglican Province of Ibadan.</p>
            </li>
            <li className="grid gap-3 py-8 md:grid-cols-[1fr_2fr]">
              <h3>Current Ministry</h3>
              <p className="lead">As Diocesan Bishop, he continues to provide spiritual oversight to the clergy, parishes, and archdeaconries of Oke-Osun, guiding the Diocese&apos;s work in evangelism, education, and community service from the Bishopscourt in Gbongan, Osun State.</p>
            </li>
          </ul>
          <p className="mt-6 text-sm text-muted">Sourced from public Anglican Communion records. The diocesan office is welcome to expand or correct any detail with first-hand information.</p>
        </div>
      </section>

      <section className="section bg-paper">
        <div className="wrap">
          <h2>Priorities of the episcopate</h2>
          <p className="lead mt-4">The Bishop provides spiritual leadership for the Diocese, overseeing clergy, parishes, evangelism, education and mission.</p>
          <dl className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {PRIORITIES.map(([t, d]) => (
              <div key={t} className="border-t-2 border-crimson pt-4"><dt className="font-display text-3xl">{t}</dt><dd className="mt-2 text-muted">{d}</dd></div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
