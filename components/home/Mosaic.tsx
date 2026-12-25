'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import SiteImage from '@/components/media/SiteImage';
import Lightbox from '@/components/media/Lightbox';
import { SLOTS, type SlotId } from '@/lib/cms/slots';
import { slotSource, useCms } from '@/lib/cms/store';

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Together the desktop spans fill a 12 by 12 rectangle with no gaps.
const TILES: { slot: SlotId; caption: string; frame: string; focus: string; from: string }[] = [
  { slot: 'home.mosaic.wide', caption: 'Synod', frame: 'col-span-2 aspect-[3/2] md:col-span-8 md:row-span-6', focus: 'object-[center_65%]', from: 'inset(0 100% 0 0)' },
  { slot: 'home.mosaic.portrait', caption: 'Our Bishop', frame: 'arch aspect-[3/4] md:col-span-4 md:row-span-8', focus: 'object-top', from: 'inset(100% 0 0 0)' },
  { slot: 'home.mosaic.couple', caption: 'The Bishop and his wife', frame: 'aspect-[3/4] md:col-span-3 md:row-span-6', focus: 'object-top', from: 'inset(100% 0 0 0)' },
  { slot: 'home.mosaic.tall', caption: 'Worship', frame: 'col-span-2 aspect-[3/2] md:col-span-5 md:row-span-6', focus: 'object-center', from: 'inset(0 0 100% 0)' },
  { slot: 'home.mosaic.small', caption: 'Cathedral of St Paul', frame: 'col-span-2 aspect-[2/1] md:col-span-4 md:row-span-4', focus: 'object-center', from: 'inset(0 0 0 100%)' },
];

export default function Mosaic() {
  const ref = useRef<HTMLElement>(null);
  const state = useCms();
  const [index, setIndex] = useState<number | null>(null);
  const photos = TILES.map(({ slot }) => ({
    src: slotSource(state, slot),
    alt: state.media.find((m) => m.id === state.slots[slot])?.alt ?? SLOTS[slot].alt,
  }));

  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-tile]').forEach((tile, i) => {
        gsap.fromTo(tile, { clipPath: TILES[i]!.from }, {
          clipPath: 'inset(0 0 0 0)', duration: 1.2, ease: 'power4.inOut', clearProps: 'clipPath',
          scrollTrigger: { trigger: tile, start: 'top 85%', once: true },
        });
        // The photograph moves a little inside its frame, like looking through a window.
        gsap.fromTo(tile.querySelector('[data-drift]'), { yPercent: -5 }, {
          yPercent: 5, ease: 'none',
          scrollTrigger: { trigger: tile, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
    });
  }, { scope: ref });

  return (
    <section ref={ref} className="section on-dark bg-night text-white">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-[14ch]">Life across the Diocese</h2>
          <Link href="/gallery" className="btn btn-line">Open the gallery</Link>
        </div>
        <ul className="mosaic mt-12 grid grid-cols-2 gap-3 md:auto-rows-[clamp(2.75rem,4.6vw,4.5rem)] md:grid-cols-12">
          {TILES.map((t, i) => (
            <li key={t.slot} data-tile className={`relative overflow-hidden md:aspect-auto ${t.frame}`}>
              <button type="button" onClick={() => setIndex(i)} aria-label={`View photo: ${photos[i]!.alt}`} className="group zoom absolute inset-0 cursor-zoom-in">
                <span data-drift className="absolute -inset-y-[6%] inset-x-0 block"><SiteImage slot={t.slot} className={t.focus} sizes={i === 0 ? '(max-width: 768px) 90vw, 870px' : '(max-width: 768px) 90vw, 540px'} /></span>
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-4 pt-12 text-left font-display text-lg transition duration-500 md:text-2xl md:[@media(hover:hover)]:translate-y-4 md:[@media(hover:hover)]:opacity-0 group-hover:!translate-y-0 group-hover:!opacity-100 group-focus-visible:!translate-y-0 group-focus-visible:!opacity-100">
                  {state.media.find((m) => m.id === state.slots[t.slot])?.caption ?? t.caption}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Lightbox photos={photos} index={index} onChange={setIndex} />
    </section>
  );
}
