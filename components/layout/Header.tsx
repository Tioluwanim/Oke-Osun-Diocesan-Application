'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, MotionConfig, motion, useMotionValueEvent, useScroll, useSpring } from 'motion/react';
import { NAV } from './nav';

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [drawer, setDrawer] = useState(false);
  const header = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const [hidden, setHidden] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  useMotionValueEvent(scrollY, 'change', (y) => {
    const down = y > (scrollY.getPrevious() ?? 0);
    setHidden(down && y > 500 && !open && !header.current?.contains(document.activeElement));
  });

  useEffect(() => { setOpen(null); setDrawer(false); setHidden(false); }, [pathname]);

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

  const current = (href: string) => (pathname === href ? 'page' : undefined);
  const group = NAV.find((g) => g.label === open);

  return (
    <MotionConfig reducedMotion="user">
      <header ref={header} onFocus={() => setHidden(false)} className={`sticky top-0 z-50 border-b border-line bg-white transition-transform duration-300 ${hidden ? '-translate-y-full' : ''}`}>
        <div className="h-1 bg-crimson"><motion.div className="h-full origin-left bg-gold" style={{ scaleX: progress }} /></div>
        <div className="wrap flex h-[4.75rem] items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/images/crest.png" alt="" width={48} height={56} priority className="h-14 w-auto" />
            <span className="font-display text-xl leading-none">
              Diocese of Oke-Osun
              <span className="mt-1 hidden font-sans text-xs text-muted sm:block">Church of Nigeria, Anglican Communion</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden h-full items-stretch gap-1 xl:flex">
            {NAV.map((g) => (
              <button
                key={g.label}
                type="button"
                aria-expanded={open === g.label}
                aria-controls="nav-panel"
                onClick={() => setOpen(open === g.label ? null : g.label)}
                className={`border-b-[3px] px-3.5 pt-[3px] text-[0.95rem] font-bold ${open === g.label || g.items.some((i) => i.href === pathname) ? 'border-crimson text-crimson' : 'border-transparent hover:text-crimson'}`}
              >
                {g.label}
              </button>
            ))}
            <Link href="/contact" aria-current={current('/contact')} className="flex items-center px-3.5 text-[0.95rem] font-bold hover:text-crimson">Contact</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/support" className="btn btn-crimson btn-sm max-sm:hidden">Give</Link>
            <button type="button" className="btn btn-line btn-sm xl:hidden" onClick={() => setDrawer(true)} aria-haspopup="dialog">Menu</button>
          </div>
        </div>

        <AnimatePresence>
          {group && (
            <motion.div
              id="nav-panel"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="on-dark absolute inset-x-0 top-full hidden bg-night text-white xl:block"
            >
              <div className="wrap grid grid-cols-[1fr_2fr] gap-10 py-10">
                <p className="font-display text-4xl">{group.label}</p>
                <ul className="grid grid-cols-3 gap-x-8">
                  {group.items.map((i, n) => (
                    <motion.li key={i.href} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + n * 0.035 }} className="border-t border-white/15">
                      <Link href={i.href} onClick={() => setOpen(null)} aria-current={current(i.href)} className="block py-4 hover:text-turquoise aria-[current=page]:text-gold">
                        <span className="font-bold">{i.label}</span>
                        {i.note && <span className="block text-sm text-white/60">{i.note}</span>}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <dialog ref={dialog} onClose={() => setDrawer(false)} aria-label="Menu" className="on-dark m-0 h-dvh max-h-none w-full max-w-none bg-night text-white">
        <div data-lenis-prevent className="h-full overflow-y-auto">
          <div className="wrap flex h-[5rem] items-center justify-between">
            <Link href="/" onClick={() => setDrawer(false)} className="font-display text-xl">Diocese of Oke-Osun</Link>
            <button type="button" className="btn btn-line btn-sm" onClick={() => setDrawer(false)}>Close</button>
          </div>
          <motion.nav
            aria-label="Mobile"
            className="wrap grid gap-8 pb-12 pt-4 sm:grid-cols-2"
            initial={false}
            animate={drawer ? 'open' : 'closed'}
            variants={{ open: { transition: { staggerChildren: 0.07 } }, closed: {} }}
          >
            {NAV.map((g) => (
              <motion.div key={g.label} variants={{ open: { opacity: 1, y: 0 }, closed: { opacity: 0, y: 24 } }}>
                <p className="mb-1 font-display text-3xl text-turquoise">{g.label}</p>
                <ul>
                  {g.items.map((i) => (
                    <li key={i.href} className="border-b border-white/10">
                      <Link href={i.href} onClick={() => setDrawer(false)} aria-current={current(i.href)} className="block py-3 aria-[current=page]:text-gold">{i.label}</Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
            <div className="flex gap-3 sm:col-span-2">
              <Link href="/support" onClick={() => setDrawer(false)} className="btn btn-gold flex-1">Give</Link>
              <Link href="/contact" onClick={() => setDrawer(false)} className="btn btn-line flex-1">Contact</Link>
            </div>
          </motion.nav>
        </div>
      </dialog>
    </MotionConfig>
  );
}
