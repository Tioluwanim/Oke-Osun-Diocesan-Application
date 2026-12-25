'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { useCms } from '@/lib/cms/store';
import type { Role } from '@/lib/cms/types';

export const ROLE_NAME: Record<Role, string> = { bishop: 'Bishop (Super Admin)', media: 'Media Team (Media Admin)' };

const RoleContext = createContext<Role>('media');
export const useRole = () => useContext(RoleContext);

const LINKS: { href: string; label: string; bishopOnly?: boolean }[] = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/media', label: 'Media Library' },
  { href: '/admin/appearance', label: 'Website Appearance' },
  { href: '/admin/live', label: 'Live Stream' },
  { href: '/admin/approvals', label: 'Approval Center' },
  { href: '/admin/content', label: 'Content', bishopOnly: true },
  { href: '/admin/events', label: 'Events', bishopOnly: true },
  { href: '/admin/registrations', label: 'Registrations', bishopOnly: true },
  { href: '/admin/administrators', label: 'Administrators', bishopOnly: true },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [role, setRole] = useState<Role>('media');
  const { requests } = useCms();
  const pending = requests.filter((r) => r.status === 'pending').length;

  useEffect(() => {
    try { if (sessionStorage.getItem('demo-role') === 'bishop') setRole('bishop'); } catch { /* keep default */ }
  }, []);

  function choose(next: Role) {
    setRole(next);
    try { sessionStorage.setItem('demo-role', next); } catch { /* not persisted */ }
  }

  const link = LINKS.find((l) => l.href === pathname);
  const blocked = link?.bishopOnly && role !== 'bishop';

  return (
    <RoleContext.Provider value={role}>
      <div className="min-h-dvh bg-paper lg:grid lg:grid-cols-[17rem_1fr]">
        <aside className="on-dark bg-night text-white lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
          <div className="flex items-center gap-3 p-5">
            <Image src="/images/crest.png" alt="" width={40} height={47} className="h-12 w-auto" />
            <p className="font-display text-xl leading-tight">Oke-Osun<br />Content desk</p>
          </div>
          <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col">
            {LINKS.filter((l) => !l.bishopOnly || role === 'bishop').map((l) => (
              <Link key={l.href} href={l.href} aria-current={pathname === l.href ? 'page' : undefined} className="relative flex shrink-0 items-center justify-between gap-3 rounded px-4 py-3 text-sm font-bold">
                {pathname === l.href && <motion.span layoutId="admin-active" className="absolute inset-0 rounded bg-crimson" />}
                <span className="relative">{l.label}</span>
                {l.href === '/admin/approvals' && pending > 0 && <span className="relative rounded-full bg-gold px-2 text-night">{pending}</span>}
              </Link>
            ))}
          </nav>
          <p className="hidden px-7 py-6 lg:block"><Link href="/" className="link text-sm">View public website</Link></p>
        </aside>

        <div className="min-w-0">
          <div role="note" className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-[#fff3cc] px-5 py-3 text-sm sm:px-8">
            <p><strong>Demonstration only.</strong> No sign-in or server. Changes stay in this browser.</p>
            <label className="flex items-center gap-2 font-bold">
              Preview as
              <select value={role} onChange={(e) => choose(e.target.value as Role)} className="input !min-h-9 !w-auto !py-1">
                {(Object.keys(ROLE_NAME) as Role[]).map((r) => <option key={r} value={r}>{ROLE_NAME[r]}</option>)}
              </select>
            </label>
          </div>
          <main className="p-5 sm:p-8 lg:p-12">
            {blocked ? (
              <div className="panel p-8"><h1 className="text-3xl">Bishop access needed</h1><p className="mt-2 text-muted">The Media Team role cannot open this section.</p></div>
            ) : children}
          </main>
        </div>
      </div>
    </RoleContext.Provider>
  );
}
