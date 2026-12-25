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
  if (p.kind === 'announcement') return <p className="whitespace-pre-line rounded bg-paper p-4">{p.body}</p>;
  if (p.kind === 'broadcast') {
    const b = p.broadcast;
    return <p className="whitespace-pre-line break-all rounded bg-paper p-4">{[`Status: ${b.status}`, b.title, b.url, b.startsAt.replace('T', ' '), b.description, b.nextTitle && `Next: ${b.nextTitle} ${b.nextStartsAt.replace('T', ' ')}`].filter(Boolean).join('\n')}</p>;
  }
  const asset = state.media.find((m) => m.id === p.assetId);
  const figure = (label: string, src?: string) => (
    <figure className="w-40">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={label} className="aspect-[4/3] w-full rounded object-cover object-top" />
      <figcaption className="mt-1 text-xs text-muted">{label}</figcaption>
    </figure>
  );
  return (
    <div className="flex flex-wrap items-start gap-4">
      {p.kind === 'slot' && request.status === 'pending' && figure('On the site now', slotSource(state, p.slot as SlotId))}
      {figure(p.kind === 'slot' ? 'Proposed' : 'Photo', asset?.src)}
      {p.kind === 'media-edit' && <p className="text-sm">Caption: {p.caption}<br />Description: {p.alt}<br />Album: {p.album}</p>}
    </div>
  );
}

export default function ApprovalCenter() {
  const role = useRole();
  const state = useCms();
  const [filter, setFilter] = useState<'pending' | 'all'>('pending');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const shown = state.requests.filter((r) => filter === 'all' || r.status === 'pending');

  return (
    <>
      <AdminTitle title="Approval Center">{role === 'bishop' ? 'Nothing from the Media Team is published until you approve it.' : 'Follow the progress of your submissions.'}</AdminTitle>
      <div className="mb-6 flex gap-2">
        {(['pending', 'all'] as const).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`btn btn-sm ${filter === f ? 'btn-crimson' : 'btn-line'}`}>{f === 'pending' ? 'Waiting' : 'All changes'}</button>
        ))}
      </div>
      {shown.length === 0 && <div className="panel p-8 text-muted">Nothing is waiting. Submissions from the Media Team appear here.</div>}
      <ul className="space-y-4">
        <AnimatePresence initial={false}>
          {shown.map((r) => (
            <motion.li key={r.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: 40 }} className="panel p-5">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
                <div><h2 className="text-xl">{r.summary}</h2><p className="text-sm text-muted">{ROLE_NAME[r.submittedBy]}, {longDate(r.submittedAt)}</p></div>
                <StatusTag status={r.status} />
              </div>
              <Preview state={state} request={r} />
              {r.reviewNote && <p className="mt-3 text-sm"><strong>Bishop’s note:</strong> {r.reviewNote}</p>}
              {role === 'bishop' && r.status === 'pending' && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <input aria-label="Note to the Media Team" placeholder="Note to the Media Team (optional)" value={notes[r.id] ?? ''} onChange={(e) => setNotes((n) => ({ ...n, [r.id]: e.target.value }))} className="input !w-full sm:!w-80" />
                  <button type="button" className="btn btn-crimson" onClick={() => review(role, r.id, 'approved', notes[r.id])}>Approve</button>
                  <button type="button" className="btn btn-line" onClick={() => review(role, r.id, 'rejected', notes[r.id])}>Reject</button>
                </div>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
