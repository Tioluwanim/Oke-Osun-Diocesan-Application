'use client';

import { useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import SiteImage from '@/components/media/SiteImage';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('[data-light]', { opacity: 0, scale: 0.6, duration: 2.2 }, 0)
        .from('[data-window]', { clipPath: 'inset(100% 0 0 0)', duration: 1.3, stagger: 0.14 }, 0.1)
        .from('[data-window] img', { scale: 1.25, duration: 1.8, stagger: 0.14 }, 0.1)
        .from('[data-line]', { yPercent: 105, duration: 1, stagger: 0.12 }, 0.25);

      // The three windows drift at different depths as the hero leaves the screen.
      gsap.utils.toArray<HTMLElement>('[data-window]').forEach((el, i) => {
        gsap.to(el, { y: [70, 24, 110][i], ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true } });
      });
    });

    // A lamp follows the pointer.
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () => {
      const section = ref.current!;
      const lamp = section.querySelector<HTMLElement>('[data-lamp]')!;
      const x = gsap.quickTo(lamp, 'x', { duration: 0.9, ease: 'power3' });
      const y = gsap.quickTo(lamp, 'y', { duration: 0.9, ease: 'power3' });
      const move = (e: PointerEvent) => {
        const r = section.getBoundingClientRect();
        x(e.clientX - r.left);
        y(e.clientY - r.top);
        gsap.to(lamp, { opacity: 1, duration: 0.6, overwrite: 'auto' });
      };
      section.addEventListener('pointermove', move);
      return () => section.removeEventListener('pointermove', move);
    });
  }, { scope: ref });

  return (
    <section ref={ref} className="on-dark relative overflow-hidden bg-night text-white">
      <div data-light aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(55%_70%_at_74%_55%,rgba(240,189,39,0.28),rgba(168,15,32,0.5)_45%,transparent_75%)]" />
      <div data-lamp aria-hidden="true" className="pointer-events-none absolute -left-64 -top-64 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(closest-side,rgba(240,189,39,0.2),transparent)] opacity-0" />
      <div className="wrap relative grid gap-12 pt-14 lg:min-h-[min(calc(100svh-7.5rem),52rem)] lg:grid-cols-[1fr_1.05fr] lg:items-center lg:pt-0">
        <div className="lg:py-20">
          <h1 className="[font-size:clamp(3.75rem,9vw,8.5rem)] leading-[0.92]">
            <span className="block overflow-hidden pb-2 pt-[0.12em]"><span data-line className="block">Shine</span></span>
            <span className="-mt-[0.12em] block overflow-hidden pb-4 pt-[0.12em]"><span data-line className="block">the light.</span></span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-white/80">
            The Anglican Diocese of Oke-Osun proclaims the Gospel of Jesus Christ through worship,
            evangelism, discipleship and compassionate service.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/about" className="btn btn-gold">Discover the Diocese</Link>
            <Link href="/archdeaconries" className="btn btn-line">Find your archdeaconry</Link>
          </div>
        </div>

        <div className="mx-auto grid h-[22rem] w-full max-w-2xl grid-cols-[1fr_1.45fr_1fr] items-end gap-2 sm:h-[30rem] sm:gap-4 lg:h-[min(72svh,40rem)] lg:self-end">
          {(['home.hero.left', 'home.hero.main', 'home.hero.right'] as const).map((slot, i) => (
            <div key={slot} data-window className={`arch relative ${i === 1 ? 'h-full' : i === 0 ? 'h-[82%]' : 'h-[74%]'}`}>
              <SiteImage slot={slot} priority sizes={i === 1 ? '(max-width: 1024px) 45vw, 300px' : '(max-width: 1024px) 30vw, 200px'} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
