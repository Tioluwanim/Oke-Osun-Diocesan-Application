'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, MotionConfig, motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { BAR, type NavItem } from './nav';
import SiteSearch from './SiteSearch';
import type { SearchEntry } from '@/lib/search';

function Chevron({ open }: { open: boolean }) {
  return <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={`transition-transform ${open ? 'rotate-180' : ''}`}><path d="m2 4 4 4 4-4" /></svg>;
}

export default function Header({ searchIndex, isLive }: { searchIndex: SearchEntry[]; isLive: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const header = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 40));

  const current = (href: string) => (pathname === href ? ('page' as const) : undefined);
  const inside = (items: NavItem[]) => items.some((i) => pathname === i.href || pathname.startsWith(`${i.href}/`));

  useEffect(() => { setOpen(null); setDrawer(false); }, [pathname]);

  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !header.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('pointerdown', close); };
  }, []);

  // A native modal dialog gives focus trapping, Escape and focus return.
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (drawer && !d.open) d.showModal();
    if (!drawer && d.open) d.close();
    document.documentElement.style.overflow = drawer ? 'hidden' : '';
  }, [drawer]);

  const bar = 'relative flex h-full items-center gap-1.5 px-3 text-[0.95rem] font-bold transition-colors hover:text-crimson';
  const underline = <motion.span layoutId="nav-underline" className="absolute inset-x-3 bottom-0 h-[3px] bg-crimson" />;

  return (
    <MotionConfig reducedMotion="user">
      <header ref={header} className={`sticky top-0 z-50 border-b border-line bg-white transition-shadow ${scrolled ? 'shadow-[0_8px_24px_-12px_rgba(28,10,13,0.35)]' : ''}`}>
        <div className={`wrap flex items-center justify-between gap-4 transition-[height] duration-300 ${scrolled ? 'h-[4.25rem]' : 'h-20'}`}>
          <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Image src="/images/crest.png" alt="" width={48} height={56} priority className={`w-auto shrink-0 transition-[height] duration-300 ${scrolled ? 'h-11' : 'h-14'}`} />
            <span className="font-display text-base leading-tight max-[379px]:text-sm sm:text-xl sm:leading-none">
              Diocese of <span className="whitespace-nowrap">Oke-Osun</span>
              <span className="mt-1 hidden font-sans text-xs text-muted sm:block">Anglican Communion</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden h-full min-[1200px]:block">
            <ul className="flex h-full">
              {BAR.map((item) =>
                item.href !== undefined ? (
                  <li key={item.label}>
                    <Link href={item.href} aria-current={current(item.href)} className={`${bar} aria-[current=page]:text-crimson`}>
                      {item.href === '/live' && isLive && <span className="h-2 w-2 animate-pulse rounded-full bg-crimson" aria-label="on air" role="img" />}
                      {item.label}
                      {pathname === item.href && underline}
                    </Link>
                  </li>
                ) : (
                  <li
                    key={item.label}
                    className="relative"
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(item.label)}
                    onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(null)}
                    onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen((o) => (o === item.label ? null : o))}
                  >
                    <button
                      type="button"
                      aria-expanded={open === item.label}
                      // detail is 0 for keyboard activation, which should toggle.
                      onClick={(e) => setOpen((o) => (e.detail === 0 && o === item.label ? null : item.label))}
                      className={`${bar} ${inside(item.items) ? 'text-crimson' : ''}`}
                    >
                      {item.label}
                      <Chevron open={open === item.label} />
                      {inside(item.items) && underline}
                    </button>
                    <AnimatePresence>
                      {open === item.label && (
                        <motion.ul
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.18 }}
                          className="absolute left-0 top-full w-72 rounded-b-md border border-t-[3px] border-line border-t-crimson bg-white p-2 shadow-xl"
                        >
                          {item.items.map((i) => (
                            <li key={i.href}>
                              <Link href={i.href} onClick={() => setOpen(null)} aria-current={current(i.href)} className="block rounded px-3 py-2.5 hover:bg-paper aria-[current=page]:bg-paper aria-[current=page]:text-crimson">
                                <span className="block text-[0.95rem] font-bold">{i.label}</span>
                                {i.note && <span className="block text-sm text-muted">{i.note}</span>}
                              </Link>
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </li>
                ),
              )}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <SiteSearch index={searchIndex} />
            <Link href="/support" className="btn btn-crimson btn-sm max-sm:!px-3 max-[379px]:!min-h-10 max-[379px]:!px-2.5">Give</Link>
            <button type="button" onClick={() => setDrawer(true)} aria-haspopup="dialog" aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded border border-line min-[1200px]:hidden">
              <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </button>
          </div>
        </div>
        <motion.div aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-gold" style={{ scaleX: progress }} />
      </header>

      <dialog
        ref={dialog}
        onClose={() => setDrawer(false)}
        onClick={(e) => e.target === e.currentTarget && setDrawer(false)}
        aria-label="Menu"
        className="drawer m-0 ml-auto h-dvh max-h-none w-[min(88vw,24rem)] max-w-none bg-white p-0 text-ink backdrop:bg-night/70"
      >
        <div data-lenis-prevent className="flex h-full flex-col">
          <div className="flex h-20 shrink-0 items-center justify-between border-b border-line px-5">
            <span className="font-display text-xl">Menu</span>
            <button type="button" onClick={() => setDrawer(false)} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded border border-line">
              <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-3 py-3">
            <ul>
              {BAR.map((item) => (
                <li key={item.label} className="border-b border-line">
                  {item.href !== undefined ? (
                    <Link href={item.href} onClick={() => setDrawer(false)} aria-current={current(item.href)} className="block px-2 py-4 font-bold aria-[current=page]:text-crimson">{item.label}</Link>
                  ) : (
                    <>
                      <button type="button" aria-expanded={section === item.label} onClick={() => setSection((s) => (s === item.label ? null : item.label))} className={`flex w-full items-center justify-between px-2 py-4 font-bold ${inside(item.items) ? 'text-crimson' : ''}`}>
                        {item.label}
                        <Chevron open={section === item.label} />
                      </button>
                      <AnimatePresence initial={false}>
                        {section === item.label && (
                          <motion.ul initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                            {item.items.map((i) => (
                              <li key={i.href}>
                                <Link href={i.href} onClick={() => setDrawer(false)} aria-current={current(i.href)} className="block rounded px-4 py-3 aria-[current=page]:bg-paper aria-[current=page]:text-crimson">{i.label}</Link>
                              </li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="border-t border-line p-5">
            <Link href="/support" onClick={() => setDrawer(false)} className="btn btn-crimson w-full">Give</Link>
          </div>
        </div>
      </dialog>
    </MotionConfig>
  );
}
