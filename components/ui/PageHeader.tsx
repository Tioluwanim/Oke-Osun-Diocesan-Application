import Link from 'next/link';
import SiteImage from '@/components/media/SiteImage';
import type { SlotId } from '@/lib/cms/slots';

interface Props {
  title: string;
  intro?: string;
  crumbs?: { label: string; href?: string }[];
  /** Managed photograph shown in an arch beside the title. */
  slot?: SlotId;
  children?: React.ReactNode;
}

export default function PageHeader({ title, intro, crumbs = [], slot, children }: Props) {
  return (
    <header className="on-dark relative overflow-hidden bg-night text-white">
      <div aria-hidden="true" className="absolute inset-y-0 right-0 w-3/4 bg-[radial-gradient(60%_80%_at_75%_100%,rgba(168,15,32,0.75),transparent_70%)]" />
      <div className={`wrap relative grid gap-10 ${slot ? 'md:grid-cols-[1.5fr_1fr] md:items-end' : ''}`}>
        <div className={`py-12 sm:py-20 ${slot ? 'md:py-24' : ''}`}>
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
    </header>
  );
}
