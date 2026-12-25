'use client';

import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** A quotation that lights up word by word as it is scrolled into view. */
export default function ScrollWords({ text, className = '' }: { text: string; className?: string }) {
  const ref = useRef<HTMLQuoteElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('span', { opacity: 0.16 }, {
        opacity: 1, stagger: 0.08, ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top 85%', end: 'bottom 50%', scrub: true },
      });
    });
  }, { scope: ref });

  return (
    <blockquote ref={ref} className={className}>
      {text.split(' ').map((word, i) => <span key={i}>{word} </span>)}
    </blockquote>
  );
}
