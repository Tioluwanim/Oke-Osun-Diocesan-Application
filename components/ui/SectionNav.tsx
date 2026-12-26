'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV } from '@/components/layout/nav';

/** Tabs for the other pages in the current section. */
export default function SectionNav() {
  const pathname = usePathname();
  const items = NAV.find((g) => g.items.some((i) => i.href === pathname))?.items.filter((i) => !i.href.includes('#'));
  if (!items || items.length < 2) return null;

  return (
    <nav aria-label="In this section" className="relative border-t border-white/15">
      <ul className="wrap flex gap-1 overflow-x-auto">
        {items.map((i) => (
          <li key={i.href} className="shrink-0">
            <Link href={i.href} aria-current={pathname === i.href ? 'page' : undefined} className={`relative block px-3 py-4 text-sm font-bold text-white/70 transition-colors hover:text-white aria-[current=page]:text-white ${pathname === i.href ? 'tab-mark' : ''}`}>
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
