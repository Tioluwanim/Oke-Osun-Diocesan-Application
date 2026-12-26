import JsonLd from '@/components/seo/JsonLd';
import { ORG_ID, SITE_ID, absolute } from '@/lib/seo';
import Link from 'next/link';
import SectionNav from './SectionNav';
import SiteImage from '@/components/media/SiteImage';
import type { SlotId } from '@/lib/cms/slots';

interface Props {
  title: string;
  /** Canonical path: adds WebPage and breadcrumb structured data. */
  path?: string;
  intro?: string;
  crumbs?: { label: string; href?: string }[];
  /** Managed photograph shown in an arch beside the title. */
  slot?: SlotId;
  children?: React.ReactNode;
}

export default function PageHeader({ path, title, intro, crumbs = [], slot, children }: Props) {
  return (
    <header className="on-dark relative overflow-hidden bg-night text-white">
      {path && (
        <JsonLd data={{
          '@context': 'https://schema.org', '@type': path === '/contact' ? 'ContactPage' : path === '/about' ? 'AboutPage' : 'WebPage',
          '@id': `${absolute(path)}#webpage`, url: absolute(path), name: title, inLanguage: 'en',
          ...(intro && { description: intro }), isPartOf: { '@id': SITE_ID }, about: { '@id': ORG_ID },
          breadcrumb: {
            '@type': 'BreadcrumbList',
            itemListElement: [{ label: 'Home', href: '/' }, ...crumbs.slice(0, -1).filter((c) => c.href), { label: crumbs.at(-1)?.label ?? title, href: path }]
              .map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: absolute(c.href!) })),
          },
        }} />
      )}
      <div aria-hidden="true" className="absolute inset-y-0 right-0 w-3/4 bg-[radial-gradient(60%_80%_at_75%_100%,rgba(168,15,32,0.75),transparent_70%)]" />
      {!slot && (
        // Lancet windows drawn in gold line, after the cathedral's.
        <svg aria-hidden="true" viewBox="0 0 300 200" fill="none" stroke="currentColor" className="pointer-events-none absolute bottom-0 right-[4%] hidden h-[85%] text-gold/35 md:block">
          {[0, 100, 200].map((x, i) => {
            const top = i === 1 ? 8 : 52;
            return [0, 9].map((n) => (
              <path key={`${x}-${n}`} d={`M${x + 10 + n} 200V${top + 62}Q${x + 10 + n} ${top + 22 + n} ${x + 50} ${top + n}Q${x + 90 - n} ${top + 22 + n} ${x + 90 - n} ${top + 62}V200`} />
            ));
          })}
        </svg>
      )}
      <div className={`wrap relative grid gap-10 ${slot ? 'md:grid-cols-[1.5fr_1fr] md:items-end' : ''}`}>
        <div className={`py-10 sm:py-16 ${slot ? 'md:py-20' : ''}`}>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap gap-2 text-sm text-white/65">
              {[{ label: 'Home', href: '/' }, ...crumbs].map((c, i) => (
                <li key={c.label} className="flex gap-2">
                  {i > 0 && <span aria-hidden="true">/</span>}
                  {c.href ? <Link href={c.href} className="hover:text-turquoise">{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="rise mt-6 max-w-[18ch] break-words [font-size:clamp(2.5rem,5vw,4.5rem)]">{title}</h1>
          {intro && <p className="rise rise-late mt-5 max-w-xl text-lg text-white/80">{intro}</p>}
          {children}
        </div>
        {slot && (
          <div className="arch relative mx-auto mb-[-2px] aspect-[4/5] w-full max-w-xs self-end md:mt-10">
            <SiteImage slot={slot} priority sizes="320px" />
          </div>
        )}
      </div>
      <SectionNav />
    </header>
  );
}
