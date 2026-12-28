'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useRole, ROLE_NAME } from '@/components/admin/AdminShell';
import { AdminTitle, StatusTag } from '@/components/admin/ui';
import { review, slotSource, useCms } from '@/lib/cms/store';
import type { ChangeRequest, CmsState } from '@/lib/cms/types';
import type { SlotId } from '@/lib/cms/slots';
import { longDate } from '@/lib/format';

function Preview({ state, request }: { state: CmsState; request: ChangeRequest }) {
  const p = request.payload;
  const box = 'whitespace-pre-line break-words rounded bg-paper p-4';
  const figure = (label: string, src?: string) => src && (
    <figure className="w-40">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={label} className="aspect-[4/3] w-full rounded object-cover object-top" />
      <figcaption className="mt-1 text-xs text-muted">{label}</figcaption>
    </figure>
  );
  if (p.kind === 'news') return <div className="space-y-3">{figure('Picture', p.image)}<p className={box}>{[p.headline, p.category, p.summary, p.body].join('\n\n')}</p></div>;
  if (p.kind === 'broadcast') {
    return <p className={box}>{[`Status: ${p.status}`, p.title, p.url, p.startsAt.replace('T', ' '), p.description, p.nextTitle && `Next: ${p.nextTitle} ${p.nextStartsAt.replace('T', ' ')}`].filter(Boolean).join('\n')}</p>;
  }
  const current = p.kind === 'media-edit' ? state.media.find((m) => m.id === p.assetId) : undefined;
  const video = p.kind === 'media' && p.mediaType === 'video' ? p.url : current?.mediaType === 'video' ? current.url : '';
  const url = p.kind === 'media-edit' ? p.url || current?.url : p.url;
  return (
    <div className="flex flex-wrap items-start gap-4">
      {p.kind === 'slot' && request.status === 'pending' && figure('On the site now', slotSource(state, p.slot as SlotId))}
      {video ? <a href={video} target="_blank" rel="noopener noreferrer" className="link">Watch the video before deciding</a> : figure(p.kind === 'slot' ? 'Proposed' : 'Photo', url)}
      {p.kind !== 'slot' && <p className="text-sm">Caption: {p.caption}<br />Description: {p.alt}<br />Album: {p.album}</p>}
    </div>
  );
}

export default function ApprovalCenter() {
  const role = useRole();
  const state = useCms();
  const [filter, setFilter] = useState<'pending' | 'all'>('pending');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const decide = (id: string, status: 'approved' | 'rejected') => review(id, status, notes[id] ?? '').then(() => setError('')).catch((e) => setError(e.message));
  const shown = state.changes.filter((r) => filter === 'all' || r.status === 'pending');

  return (
    <>
      <AdminTitle title="Approval Center">{role === 'bishop' ? 'Nothing from the Media Team is published until you approve it.' : 'Follow the progress of your submissions.'}</AdminTitle>
      <div className="mb-6 flex gap-2">
        {(['pending', 'all'] as const).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`btn btn-sm ${filter === f ? 'btn-crimson' : 'btn-line'}`}>{f === 'pending' ? 'Waiting' : 'All changes'}</button>
        ))}
      </div>
      {error && <p role="alert" className="mb-4 font-bold text-crimson">{error}</p>}
      {shown.length === 0 && <div className="panel p-8 text-muted">Nothing is waiting. Submissions from the Media Team appear here.</div>}
      <ul className="space-y-4">
        <AnimatePresence initial={false}>
          {shown.map((r) => (
            <motion.li key={r.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: 40 }} className="panel p-5">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                <div><h2 className="text-xl">{r.summary}</h2><p className="text-sm text-muted">{r.submittedByName} ({ROLE_NAME[r.submittedBy === 'admin' ? 'bishop' : 'media']}), {longDate(r.submittedAt)}</p></div>
                <StatusTag status={r.status} />
              </div>
              <Preview state={state} request={r} />
              {r.reviewNote && <p className="mt-3 text-sm"><strong>Bishop’s note:</strong> {r.reviewNote}</p>}
              {role === 'bishop' && r.status === 'pending' && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <input aria-label="Note to the Media Team" placeholder="Note to the Media Team (optional)" value={notes[r.id] ?? ''} onChange={(e) => setNotes((n) => ({ ...n, [r.id]: e.target.value }))} className="input !w-full sm:!w-80" />
                  <button type="button" className="btn btn-crimson" onClick={() => decide(r.id, 'approved')}>Approve</button>
                  <button type="button" className="btn btn-line" onClick={() => decide(r.id, 'rejected')}>Reject</button>
                </div>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
