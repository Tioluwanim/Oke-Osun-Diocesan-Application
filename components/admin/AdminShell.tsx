'use client';

import { createContext, useCallback, useContext, useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'motion/react';
import { api, loadCms, useCms } from '@/lib/cms/store';
import type { Role } from '@/lib/cms/types';

export const ROLE_NAME: Record<Role, string> = { bishop: 'Bishop (Super Admin)', media: 'Media Team (Media Admin)' };

const RoleContext = createContext<Role>('media');
export const useRole = () => useContext(RoleContext);

const LINKS: { href: string; label: string; bishopOnly?: boolean }[] = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/media', label: 'Media Library' },
  { href: '/admin/appearance', label: 'Website Appearance' },
  { href: '/admin/live', label: 'Live Stream' },
  { href: '/admin/content', label: 'News' },
  { href: '/admin/approvals', label: 'Approval Center' },
  { href: '/admin/events', label: 'Events', bishopOnly: true },
  { href: '/admin/registrations', label: 'Registrations', bishopOnly: true },
  { href: '/admin/administrators', label: 'Administrators', bishopOnly: true },
];

type User = { fullName: string; email: string; role: 'admin' | 'media' };
type Session = { state: 'loading' | 'out' | 'setup' } | { state: 'in'; user: User };

function Centred({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-night p-5">
      <div className="panel w-full max-w-md p-7 sm:p-9">
        <Image src="/images/crest.png" alt="" width={48} height={57} className="mb-4 h-14 w-auto" />
        <h1 className="text-3xl">{title}</h1>
        {children}
        <p className="mt-6"><Link href="/" className="link text-sm">Back to the website</Link></p>
      </div>
    </div>
  );
}

function SignIn({ onDone }: { onDone: (user: User) => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onDone((await api<{ user: User }>('session', { method: 'POST', body: Object.fromEntries(new FormData(e.currentTarget)) })).user);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Centred title="Staff sign in">
      <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="username" className="input" required /></div>
        <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" className="input" required /></div>
        {error && <p role="alert" className="font-bold text-crimson">{error}</p>}
        <button className="btn btn-crimson" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link href="/admin/activate" className="link text-sm">I have an invite code</Link>
      </form>
    </Centred>
  );
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const open = pathname === '/admin/activate';
  const [session, setSession] = useState<Session>({ state: 'loading' });
  const [loadError, setLoadError] = useState('');
  const pending = useCms().changes.filter((r) => r.status === 'pending').length;

  const enter = useCallback((user: User) => {
    setSession({ state: 'in', user });
    loadCms().then(() => setLoadError('')).catch((e) => setLoadError(e.message));
  }, []);

  useEffect(() => {
    if (open) return;
    api<{ user: User }>('session').then((d) => enter(d.user)).catch((e) => setSession({ state: e.message === 'not-configured' ? 'setup' : 'out' }));
    const out = () => setSession({ state: 'out' });
    window.addEventListener('staff-signed-out', out);
    return () => window.removeEventListener('staff-signed-out', out);
  }, [open, enter]);

  if (open) return <>{children}</>;
  if (session.state === 'loading') return <Centred title="Opening the content desk"><p className="mt-3 text-muted">One moment.</p></Centred>;
  if (session.state === 'setup') return <Centred title="Not connected yet"><p className="mt-3 text-muted">The content service has not been set up for this website. Deploy the service in <code>backend</code> and set <code>FASTAPI_URL</code>.</p></Centred>;
  if (session.state !== 'in') return <SignIn onDone={enter} />;

  const role: Role = session.user.role === 'admin' ? 'bishop' : 'media';
  const blocked = LINKS.find((l) => l.href === pathname)?.bishopOnly && role !== 'bishop';

  async function signOut() {
    await api('session', { method: 'DELETE' }).catch(() => {});
    window.location.assign('/admin');
  }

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
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white px-5 py-3 text-sm sm:px-8">
            <p><strong>{session.user.fullName}</strong>, {ROLE_NAME[role]}</p>
            <button type="button" className="btn btn-line btn-sm" onClick={signOut}>Sign out</button>
          </div>
          <main className="p-5 sm:p-8 lg:p-12">
            {loadError && <p role="alert" className="mb-6 font-bold text-crimson">{loadError}</p>}
            {blocked ? (
              <div className="panel p-8"><h1 className="text-3xl">Bishop access needed</h1><p className="mt-2 text-muted">The Media Team role cannot open this section.</p></div>
            ) : children}
          </main>
        </div>
      </div>
    </RoleContext.Provider>
  );
}
