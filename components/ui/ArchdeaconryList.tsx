'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import EmptyState from './EmptyState';
import type { Archdeaconry } from '@/types';

export default function ArchdeaconryList({ list }: { list: Archdeaconry[] }) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const shown = list.filter((a) => `${a.name} ${a.archdeacon} ${a.headquarters}`.toLowerCase().includes(q));

  return (
    <>
      <div className="field max-w-md">
        <label htmlFor="arch-search">Search by place, church or archdeacon</label>
        <input id="arch-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="input" />
      </div>
      <p aria-live="polite" className="mb-4 mt-3 text-sm text-muted">{shown.length} of {list.length} archdeaconries</p>
      {shown.length === 0 ? <EmptyState title="No match" message="Try a shorter word, or clear the search." /> : (
        <MotionConfig reducedMotion="user">
        <ul className="rows">
          <AnimatePresence initial={false} mode="popLayout">
          {shown.map((a) => (
            <motion.li layout="position" key={a.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Link href={`/archdeaconries/${a.slug}`} className="row-link group grid gap-2 py-7 md:grid-cols-[1.3fr_1.7fr_auto] md:items-center md:gap-8">
                <h2 className="text-3xl group-hover:text-crimson">{a.name.replace(' Archdeaconry', '')}</h2>
                <p><strong>{a.archdeacon}</strong><span className="block text-muted">{a.headquarters}</span></p>
                <p className="text-muted md:w-28 md:text-right">{a.parishCount} parishes</p>
              </Link>
            </motion.li>
          ))}
          </AnimatePresence>
        </ul>
        </MotionConfig>
      )}
    </>
  );
}
