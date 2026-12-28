'use client';

/** The staff area's view of the content service. Roles are enforced there, not here. */
import { useSyncExternalStore } from 'react';
import { SLOTS, type SlotId } from './slots';
import { compressImage } from './image';
import { asMedia } from '@/lib/media';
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
  const next = await api<CmsState>('cms/state');
  state = { ...next, media: next.media.map(asMedia) };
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

export async function deleteMedia(id: string) {
  await api(`media/${id}`, { method: 'DELETE' });
  await loadCms();
}

/**
 * Sends a photograph straight from the browser to Cloudinary using a signature from the
 * content service. Where Cloudinary is not set up, the older storage route is tried.
 * Re-encoding first also strips location data that phones hide in photographs.
 */
export async function uploadImage(file: File): Promise<{ publicId: string } | { url: string }> {
  const { images } = await api<{ images: boolean }>('media/config').catch(() => ({ images: false }));
  const photo = await compressImage(file, images ? 2560 : 1600);
  const form = new FormData();
  if (!images) {
    form.append('file', photo, 'photo.jpg');
    form.append('folder', 'uploads');
    return { url: (await api<{ url: string }>('uploads', { method: 'POST', body: form })).url };
  }
  const ticket = await api<{ uploadUrl: string; fields: Record<string, string>; maxBytes: number }>('media/sign', { method: 'POST' });
  if (photo.size > ticket.maxBytes) throw new Error(`${file.name} is too large even after resizing.`);
  Object.entries(ticket.fields).forEach(([k, v]) => form.append(k, String(v)));
  form.append('file', photo, 'photo.jpg');
  const res = await fetch(ticket.uploadUrl, { method: 'POST', body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error?.message ?? `${file.name} did not upload.`);
  return { publicId: data.public_id };
}

export const slotSource = (s: CmsState, slot: SlotId) => s.slots[slot]?.url ?? SLOTS[slot].src;

/** Built-in photographs and approved uploads: everything that may be placed on the site. */
export function approvedPhotos(s: CmsState) {
  const builtIn = new Map(Object.values(SLOTS).map((x) => [x.src, { url: x.src, alt: x.alt, caption: x.alt }]));
  return [...s.media.filter((m) => m.status === 'approved' && m.mediaType === 'image'), ...builtIn.values()];
}
