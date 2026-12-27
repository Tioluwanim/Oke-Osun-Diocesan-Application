'use client';

/** The staff area's view of the content service. Roles are enforced there, not here. */
import { useSyncExternalStore } from 'react';
import { SLOTS, type SlotId } from './slots';
import type { ChangePayload, CmsState, Status } from './types';

let queue: Promise<unknown> = Promise.resolve();

/** One request at a time, so two of them never renew the sign-in together. */
export function api<T = any>(path: string, init?: { method?: string; body?: object | FormData }): Promise<T> {
  const run = async () => {
    const form = init?.body instanceof FormData;
    const res = await fetch(`/api/staff/${path}`, {
      method: init?.method ?? 'GET',
      headers: init?.body && !form ? { 'Content-Type': 'application/json' } : undefined,
      body: form ? (init!.body as FormData) : init?.body && JSON.stringify(init.body),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && path !== 'session') window.dispatchEvent(new Event('staff-signed-out'));
    if (!res.ok) {
      const d = data.detail;
      throw new Error(typeof d === 'string' ? d : d?.[0]?.msg?.replace('Value error, ', `${d[0].loc?.at(-1)}: `) ?? 'That did not work. Try again.');
    }
    return data as T;
  };
  const next = queue.then(run, run);
  queue = next.catch(() => {});
  return next;
}

const EMPTY: CmsState = { media: [], slots: {}, changes: [], news: [], broadcast: null };
let state = EMPTY;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => (listeners.add(l), () => { listeners.delete(l); });

export const useCms = () => useSyncExternalStore(subscribe, () => state, () => EMPTY);

export async function loadCms() {
  state = await api<CmsState>('cms/state');
  listeners.forEach((l) => l());
}

/** The Bishop's changes publish at once; the Media Team's wait for approval. */
export async function submitChange(payload: ChangePayload, summary: string) {
  const result = await api<{ status: Status }>('cms/changes', { method: 'POST', body: { payload, summary: summary.slice(0, 200) } });
  await loadCms();
  return result.status === 'approved' ? 'Published.' : 'Sent to the Bishop for approval.';
}

export async function review(id: string, status: 'approved' | 'rejected', note: string) {
  await api(`cms/changes/${id}/review`, { method: 'POST', body: { status, note } });
  await loadCms();
}

export async function uploadImage(file: Blob): Promise<string> {
  const form = new FormData();
  form.append('file', file, 'photo.jpg');
  form.append('folder', 'uploads');
  return (await api<{ url: string }>('uploads', { method: 'POST', body: form })).url;
}

export const slotSource = (s: CmsState, slot: SlotId) => s.slots[slot]?.url ?? SLOTS[slot].src;

/** Built-in photographs and approved uploads: everything that may be placed on the site. */
export function approvedPhotos(s: CmsState) {
  const builtIn = new Map(Object.values(SLOTS).map((x) => [x.src, { url: x.src, alt: x.alt, caption: x.alt }]));
  return [...s.media.filter((m) => m.status === 'approved'), ...builtIn.values()];
}
