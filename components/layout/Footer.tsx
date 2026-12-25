import Link from 'next/link';
import Image from 'next/image';
import { NAV } from './nav';
import { SITE } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="on-dark bg-night text-white/80">
      <div className="bg-crimson text-white">
        <div className="wrap flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
          <p className="font-display text-3xl sm:text-4xl">Join us in worship this Sunday.</p>
          <dl className="flex flex-wrap gap-x-10 gap-y-3">
            {SITE.serviceTimes.map(([name, time]) => (
              <div key={name}>
                <dd className="font-display text-2xl text-gold">{time}</dd>
                <dt className="text-sm">{name}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="wrap grid gap-12 py-16 lg:grid-cols-[1.2fr_2fr]">
        <div>
          <Image src="/images/crest.png" alt="Crest of the Anglican Diocese of Oke-Osun" width={120} height={140} className="h-32 w-auto" />
          <address className="mt-6 max-w-xs space-y-2 not-italic">
            <p>{SITE.address}</p>
            <p><a href={SITE.phoneHref} className="link">{SITE.phone}</a></p>
            <p><a href={`mailto:${SITE.email}`} className="link">{SITE.email}</a></p>
          </address>
        </div>
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {NAV.map((g) => (
            <div key={g.label}>
              <h2 className="mb-3 text-xl text-white">{g.label}</h2>
              <ul className="space-y-2 text-[0.95rem]">
                {g.items.map((i) => (
                  <li key={i.href}><Link href={i.href} className="hover:text-turquoise">{i.label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="wrap flex flex-wrap justify-between gap-4 py-6 text-sm text-white/60">
          <p>© {new Date().getFullYear()} Diocese of Oke-Osun</p>
          <p className="flex gap-6">
            <Link href="/support" className="hover:text-white">Give</Link>
            <Link href="/contact" className="hover:text-white">Contact</Link>
            <Link href="/admin" className="hover:text-white">Staff area</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
