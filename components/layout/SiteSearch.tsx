'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { SearchEntry } from '@/lib/search';

const SUGGESTED = ['/about/bishop', '/archdeaconries', '/events', '/prayer', '/support'];

export default function SiteSearch({ index }: { index: SearchEntry[] }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = words.length
    ? index.filter((e) => words.every((w) => `${e.title} ${e.detail} ${e.kind}`.toLowerCase().includes(w))).slice(0, 8)
    : index.filter((e) => SUGGESTED.includes(e.href));

  function open() {
    setQuery('');
    setActive(0);
    dialog.current?.showModal();
  }
  function go(href: string) {
    dialog.current?.close();
    router.push(href);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest('input, textarea, select');
      if (((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) && !dialog.current?.open) {
        e.preventDefault();
        open();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <button type="button" onClick={open} aria-label="Search the website" aria-haspopup="dialog" className="grid h-10 w-10 place-items-center rounded hover:bg-paper">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></svg>
      </button>

      <dialog
        ref={dialog}
        aria-label="Search"
        data-lenis-prevent
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="mx-auto mt-[10vh] w-[min(92vw,40rem)] rounded-md bg-white p-0 text-ink shadow-2xl backdrop:bg-night/70"
      >
        <form
          onSubmit={(e) => { e.preventDefault(); if (results[active]) go(results[active]!.href); }}
          className="border-b border-line p-3"
        >
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActive(0); }}
            onKeyDown={(e) => {
              if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
              e.preventDefault();
              setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % (results.length || 1));
            }}
            placeholder="Search events, archdeaconries, sermons…"
            aria-label="Search the website"
            className="input text-lg"
          />
        </form>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {results.map((r, i) => (
            <li key={r.href}>
              <button type="button" onClick={() => go(r.href)} onPointerMove={() => setActive(i)} aria-current={i === active} className="flex w-full items-center justify-between gap-4 rounded px-3 py-3 text-left aria-[current=true]:bg-paper">
                <span><span className="block font-bold">{r.title}</span><span className="block text-sm text-muted">{r.detail}</span></span>
                <span className="shrink-0 text-xs font-bold text-teal">{r.kind}</span>
              </button>
            </li>
          ))}
          {results.length === 0 && <li className="px-3 py-6 text-muted">Nothing matches “{query}”. Try a place, a date or a ministry.</li>}
        </ul>
      </dialog>
    </>
  );
}
