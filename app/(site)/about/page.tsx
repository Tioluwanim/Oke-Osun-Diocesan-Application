import { pageMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/ui/PageHeader';
import Reveal from '@/components/media/Reveal';
import SiteImage from '@/components/media/SiteImage';
import { getEvents } from '@/lib/api';
import { longDate } from '@/lib/format';

export const metadata: Metadata = pageMetadata('/about');

const MISSION = [
  'To be actively engaged in holistic mission through pragmatic evangelism and discipleship.',
  'To be vanguard of qualitative education, commerce, good medical care and coordinated social welfare schemes.',
  'To revive Anglican spirituality by emphasizing practical Christianity.',
  'To empower our youth through vocational training, entrepreneurship and agriculture.',
  'To give more opportunities to our clergy for further studies and refresher courses.',
  'To be a giving and caring Church like the Macedonians (2 Cor. 8:1–5).',
];

const VALUES = [
  ['Biblical authority', "We uphold the Holy Scriptures as God's inspired Word."],
  ['Prayer', 'Prayer is central to our worship, ministry, and daily life.'],
  ['Discipleship', 'We nurture believers to grow in faith and Christlike character.'],
  ['Service', "We demonstrate God's love through compassionate service."],
];

export const revalidate = 60;

export default async function AboutPage() {
  const atCathedral = (await getEvents())
    .filter((e) => /cathedral/i.test(e.location))
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <>
      <PageHeader path="/about" title="About the Diocese" intro="Serving Christ, serving humanity, transforming communities." slot="about.header" crumbs={[{ label: 'About' }]} />

      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-[2fr_3fr]">
          <h2>Who we are</h2>
          <div className="space-y-5">
            <p className="font-display text-2xl leading-snug sm:text-3xl">The Oke-Osun Diocese is part of the Church of Nigeria (Anglican Communion), committed to proclaiming the Gospel of Jesus Christ, strengthening Christian families, raising faithful disciples, and serving communities through education, healthcare, evangelism, and social development.</p>
            <p className="lead">Our Diocese seeks to glorify God by nurturing believers, training clergy and lay leaders, planting churches, and demonstrating Christ&apos;s love through compassionate service. It belongs to the Anglican Province of Ibadan and was established in 1993.</p>
          </div>
        </div>
      </section>

      <section id="cathedral" className="section scroll-mt-20 border-t border-line">
        <div className="wrap grid gap-10 lg:grid-cols-[2fr_3fr]">
          <div>
            <h2>The Cathedral</h2>
            <p className="mt-4 font-display text-2xl text-teal">Cathedral Church of St. Paul, Gbongan, Osun State</p>
          </div>
          <div>
            <p className="lead">St. Paul&apos;s is the Cathedral of the Diocese of Oke-Osun, the seat of the Diocesan Bishop.</p>
            <p className="mt-6 border-l-4 border-gold pl-4">
              <strong>The Ven. O. O. Olaniran</strong>
              <span className="block text-muted">Dean of the Cathedral</span>
            </p>
            {atCathedral.length > 0 && (
              <>
                <h3 className="mt-10">Diocesan services and gatherings at the Cathedral</h3>
                <ul className="rows mt-4">
                  {atCathedral.map((e) => (
                    <li key={e.id}>
                      <Link href={`/events/${e.id}`} className="row-link group grid gap-1 py-3 sm:grid-cols-[2fr_1fr] sm:gap-6">
                        <span className="font-bold group-hover:text-crimson">{e.title}</span>
                        <span className="text-muted sm:text-right">{longDate(e.date)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="section bg-paper">
        <div className="wrap grid gap-14 lg:grid-cols-2">
          <div>
            <h2>Our vision</h2>
            <p className="lead mt-6">Our vision is to build a virile Diocese that shall be growing light in the darkness of the world, shining brighter every day through the proclamation of the Gospel of our Lord Jesus Christ to both old and young people in society; winning souls for Christ, baptizing, teaching and making them disciples to disciple others fit for the Kingdom of God.</p>
          </div>
          <div>
            <h2>Our mission</h2>
            <p className="lead mt-6">Oke-Osun shall be a Bible-based Diocese that is on the path of rebirth at the ancient way of worshipping God in Spirit and truth.</p>
            <ul className="rows mt-6">{MISSION.map((m) => <li key={m} className="py-3">{m}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>A people shaped by faith</h2>
          <dl className="rows mt-10">
            {VALUES.map(([t, d]) => (
              <div key={t} className="grid gap-2 py-6 md:grid-cols-2 md:items-baseline">
                <dt className="font-display text-3xl text-crimson">{t}</dt>
                <dd className="lead">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section on-dark bg-night text-center text-white">
        <div className="wrap">
          <h2>A people of light</h2>
          <ul className="mt-10 space-y-3 font-display text-4xl sm:text-6xl">
            <li className="text-turquoise">We are the Light of the World</li>
            <li>Arise and Shine</li>
            <li className="text-gold">Shine the Light</li>
          </ul>
          <div className="mx-auto mt-16 max-w-2xl border-t border-white/20 pt-12">
            <h3 className="text-4xl text-gold">Holy Ghost Fire</h3>
            <p className="mt-4 text-lg text-white/80">A people alive in Christ, walking in the light, rising in faith, and burning with the fire of the Holy Spirit.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <Reveal className="wrap grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h2>Our history</h2>
            <p className="lead mt-6">The history of Oke-Osun Diocese is a testimony to God&apos;s faithfulness. From its establishment, the Diocese has continued to grow through dedicated clergy, faithful members, and committed evangelistic efforts. Over the years, new parishes, educational institutions, and ministries have been established to strengthen the Anglican witness throughout the region.</p>
            <p className="lead mt-4">Today, the Diocese continues to invest in evangelism, youth development, leadership training, mission work, and community transformation, remaining committed to the Great Commission and the historic Anglican faith.</p>
            <Link href="/resources" className="link mt-8 inline-block">History and constitution documents</Link>
          </div>
          <div data-reveal className="relative aspect-[3/2] overflow-hidden"><SiteImage slot="about.story" className="object-center" sizes="(max-width: 1024px) 90vw, 620px" /></div>
        </Reveal>
      </section>
    </>
  );
}
