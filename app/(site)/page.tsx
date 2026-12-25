import Link from 'next/link';
import Hero from '@/components/home/Hero';
import Reveal from '@/components/media/Reveal';
import SiteImage from '@/components/media/SiteImage';
import EventRows from '@/components/ui/EventRows';
import { getArchdeaconries, getEvents, getNews, getSermons } from '@/lib/api';
import { longDate, today } from '@/lib/format';

export const revalidate = 3600;

export default async function HomePage() {
  const [events, news, sermons, archdeaconries] = await Promise.all([getEvents(), getNews(), getSermons(), getArchdeaconries()]);
  const upcoming = events.filter((e) => e.date >= today()).sort((a, b) => a.date.localeCompare(b.date));
  const recent = events.filter((e) => e.date < today()).sort((a, b) => b.date.localeCompare(a.date));
  const sermon = sermons[0];

  return (
    <>
      <Hero />

      <section className="section">
        <Reveal className="wrap grid gap-12 lg:grid-cols-[5fr_7fr] lg:items-center">
          <div data-reveal className="arch relative mx-auto aspect-[4/5] w-full max-w-md">
            <SiteImage slot="home.bishop" sizes="(max-width: 1024px) 90vw, 450px" />
          </div>
          <div>
            <h2>A welcome from the Bishop</h2>
            <blockquote className="mt-8 max-w-2xl font-display text-2xl leading-snug sm:text-3xl">
              “Dear Brothers and Sisters in Christ, it is my joy to welcome you to the official
              website of the Diocese of Oke-Osun.”
            </blockquote>
            <p className="lead mt-6">
              Our Diocese remains committed to the proclamation of the saving Gospel of Jesus Christ,
              the teaching of God&apos;s Holy Word, the celebration of the Sacraments, and the
              extension of God&apos;s love to all people.
            </p>
            <p className="mt-6 border-l-4 border-gold pl-4">
              <strong>The Rt. Rev. Oluwagbemiro Ayodele Fabuluje</strong>
              <span className="block text-muted">Diocesan Bishop of Oke-Osun</span>
            </p>
            <Link href="/about/bishop" className="link mt-8 inline-block">Read the full message</Link>
          </div>
        </Reveal>
      </section>

      <section className="section bg-paper">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2>{upcoming.length ? 'Coming up' : 'Recently in the Diocese'}</h2>
            <p className="lead mt-4">
              {upcoming.length ? "From the Bishop's itinerary and diocesan calendar." : 'The next calendar has not been published yet.'}
            </p>
            <Link href="/events" className="link mt-6 inline-block">All events and programmes</Link>
          </div>
          <EventRows events={(upcoming.length ? upcoming : recent).slice(0, 5)} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="max-w-[16ch]">Life across the Diocese</h2>
          <Reveal className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-12 md:grid-rows-[18rem_16rem]">
            <div data-reveal className="zoom relative col-span-2 aspect-[3/2] overflow-hidden md:col-span-8 md:aspect-auto"><SiteImage slot="home.mosaic.wide" className="object-[center_75%]" sizes="(max-width: 768px) 90vw, 850px" /></div>
            <div data-reveal className="zoom relative aspect-[3/4] overflow-hidden md:col-span-4 md:row-span-2 md:aspect-auto"><SiteImage slot="home.mosaic.tall" sizes="(max-width: 768px) 45vw, 420px" /></div>
            <div data-reveal className="zoom relative aspect-[3/4] overflow-hidden md:col-span-5 md:aspect-auto"><SiteImage slot="home.mosaic.small" sizes="(max-width: 768px) 45vw, 520px" /></div>
            <div className="col-span-2 flex flex-col justify-between gap-6 bg-turquoise p-7 md:col-span-3">
              <p className="font-display text-2xl leading-tight">Worship, fellowship and service, in pictures.</p>
              <Link href="/gallery" className="btn btn-line self-start">Open the gallery</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section on-dark bg-crimson-deep text-white">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2>{archdeaconries.length} archdeaconries, one family</h2>
            <p className="mt-5 max-w-md text-white/80">Choose yours to see its archdeacon, headquarters church and number of parishes.</p>
          </div>
          <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
            {archdeaconries.map((a) => (
              <li key={a.id} className="border-b border-white/20">
                <Link href={`/archdeaconries/${a.slug}`} className="block py-4 font-display text-2xl hover:text-gold">
                  {a.name.replace(' Archdeaconry', '')}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid gap-16 lg:grid-cols-2">
          <div>
            <h2>News</h2>
            <ul className="rows mt-8">
              {news.map((n) => (
                <li key={n.id} className="py-6">
                  <p className="text-sm text-muted">{longDate(n.date)}</p>
                  <h3 className="mt-1"><Link href={`/news/${n.slug}`} className="hover:text-crimson">{n.headline}</Link></h3>
                  <p className="mt-2 text-muted">{n.summary}</p>
                </li>
              ))}
            </ul>
            <Link href="/news" className="link mt-6 inline-block">All news</Link>
          </div>
          {sermon && (
            <div className="self-start bg-paper p-8 sm:p-10">
              <h2>Latest sermon</h2>
              <p className="mt-8 font-display text-4xl text-teal">{sermon.scripture}</p>
              <h3 className="mt-3">{sermon.title}</h3>
              <p className="mt-1 text-muted">{sermon.preacher}, {longDate(sermon.date)}</p>
              <p className="mt-4">{sermon.description}</p>
              <Link href={`/sermons/${sermon.id}`} className="btn btn-crimson mt-8">Open sermon</Link>
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-line">
        <div className="wrap grid md:grid-cols-2">
          <Link href="/prayer" className="group py-14 md:border-r md:border-line md:pr-12">
            <h2 className="group-hover:text-crimson">How can we pray for you?</h2>
            <p className="lead mt-3">Send a request to the diocesan prayer team.</p>
          </Link>
          <Link href="/support" className="group border-t border-line py-14 md:border-t-0 md:pl-12">
            <h2 className="group-hover:text-crimson">Partner in the mission</h2>
            <p className="lead mt-3">Support churches, clergy, schools and families in need.</p>
          </Link>
        </div>
      </section>
    </>
  );
}
