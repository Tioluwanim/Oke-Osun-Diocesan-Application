'use client';

import { useState } from 'react';
import { useRole } from '@/components/admin/AdminShell';
import { AdminTitle, StatusTag } from '@/components/admin/ui';
import { slotSource, submitChange, useCms } from '@/lib/cms/store';
import { SLOTS, type SlotId } from '@/lib/cms/slots';

export default function AppearanceManager() {
  const role = useRole();
  const state = useCms();
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const ids = Object.keys(SLOTS) as SlotId[];
  const pages = [...new Set(ids.map((id) => SLOTS[id].page))];
  const approved = state.media.filter((m) => m.status === 'approved');

  function propose(slot: SlotId) {
    const asset = approved.find((m) => m.id === picked[slot]);
    if (!asset) return;
    const ok = submitChange(role, { kind: 'slot', slot, assetId: asset.id }, `${SLOTS[slot].page}, ${SLOTS[slot].label}: use “${asset.caption}”`);
    setMessage(!ok ? 'The change could not be saved.' : role === 'bishop' ? 'Image replaced in this browser.' : 'Sent to the Bishop for approval.');
    setPicked((p) => ({ ...p, [slot]: '' }));
  }

  return (
    <>
      <AdminTitle title="Website Appearance">Choose which approved photo appears in each place on the website. Upload new photos in the Media Library first.</AdminTitle>
      <p aria-live="polite" className="mb-4 font-bold text-teal">{message}</p>
      {pages.map((page) => (
        <section key={page} className="mb-10">
          <h2 className="mb-4 text-2xl">{page}</h2>
          <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {ids.filter((id) => SLOTS[id].page === page).map((id) => {
              const waiting = state.requests.some((r) => r.status === 'pending' && r.payload.kind === 'slot' && r.payload.slot === id);
              const preview = approved.find((m) => m.id === picked[id])?.src ?? slotSource(state, id);
              return (
                <li key={id} className="panel flex flex-col gap-3 p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={preview} alt="" className="aspect-video w-full rounded object-cover object-top" />
                  <div className="flex items-center justify-between gap-2"><label htmlFor={id} className="font-bold">{SLOTS[id].label}</label>{waiting && <StatusTag status="pending" />}</div>
                  <select id={id} className="input" value={picked[id] ?? ''} onChange={(e) => setPicked((p) => ({ ...p, [id]: e.target.value }))}>
                    <option value="">Choose a replacement</option>
                    {approved.map((m) => <option key={m.id} value={m.id}>{m.caption}</option>)}
                  </select>
                  <button type="button" className="btn btn-crimson btn-sm" disabled={!picked[id]} onClick={() => propose(id)}>{role === 'bishop' ? 'Replace image' : 'Send for approval'}</button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
