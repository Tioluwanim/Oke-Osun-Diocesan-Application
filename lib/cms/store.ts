'use client';

/**
 * DEMO persistence: everything lives in this browser's localStorage. There is no server,
 * no authentication and nothing is shared between devices. To connect a backend, replace
 * the functions in this file with API calls and enforce roles on the server.
 */
import { useSyncExternalStore } from 'react';
import { SLOTS, type SlotId } from './slots';
import type { ChangePayload, CmsState, MediaAsset, Role, Status } from './types';

const KEY = 'okeosun-cms-v1';
const now = () => new Date().toISOString();
const uid = () => Math.random().toString(36).slice(2, 10);

const seedMedia: MediaAsset[] = Array.from(new Map(Object.values(SLOTS).map((s) => [s.src, s.alt]))).map(
  ([src, alt]) => ({ id: src, src, alt, caption: alt, album: 'Website', uploadedBy: 'bishop', createdAt: '2026-01-01T00:00:00Z', status: 'approved' }),
);

const SEED: CmsState = { media: seedMedia, slots: {}, requests: [], admins: [] };

let cache: CmsState | null = null;
const listeners = new Set<() => void>();

function read(): CmsState {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...SEED, ...JSON.parse(raw) } : SEED;
  } catch {
    cache = SEED;
  }
  return cache!;
}

/** Returns false if the browser refused to save (usually storage full). */
function write(next: CmsState): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  cache = next;
  listeners.forEach((l) => l());
  return true;
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; l(); } };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(l); window.removeEventListener('storage', onStorage); };
}

export const useCms = () => useSyncExternalStore(subscribe, read, () => SEED);

function apply(state: CmsState, p: ChangePayload, status: Status): CmsState {
  const patch = (id: string, change: Partial<MediaAsset>) =>
    state.media.map((m) => (m.id === id ? { ...m, ...change } : m));
  if (p.kind === 'media') return { ...state, media: patch(p.assetId, { status }) };
  if (status !== 'approved') return state;
  if (p.kind === 'broadcast') return { ...state, broadcast: p.broadcast };
  if (p.kind === 'slot') return { ...state, slots: { ...state.slots, [p.slot]: p.assetId } };
  if (p.kind === 'media-edit') return { ...state, media: patch(p.assetId, { caption: p.caption, alt: p.alt, album: p.album }) };
  return state;
}

/** The Bishop's changes publish immediately; the Media Team's wait for approval. */
function propose(state: CmsState, role: Role, payload: ChangePayload, summary: string): CmsState {
  const status: Status = role === 'bishop' ? 'approved' : 'pending';
  const request = { id: uid(), payload, summary, submittedBy: role, submittedAt: now(), status };
  return { ...apply(state, payload, status), requests: [request, ...state.requests] };
}

export const submitChange = (role: Role, payload: ChangePayload, summary: string) =>
  write(propose(read(), role, payload, summary));

export function addMedia(role: Role, input: Pick<MediaAsset, 'src' | 'alt' | 'caption' | 'album'>) {
  const asset: MediaAsset = { ...input, id: uid(), uploadedBy: role, createdAt: now(), status: 'pending' };
  const s = read();
  return write(propose({ ...s, media: [asset, ...s.media] }, role, { kind: 'media', assetId: asset.id }, `New photo: ${asset.caption || asset.alt}`));
}

export function review(role: Role, id: string, status: 'approved' | 'rejected', note = '') {
  if (role !== 'bishop') return false;
  const s = read();
  const r = s.requests.find((x) => x.id === id);
  if (!r || r.status !== 'pending') return false;
  const next = apply(s, r.payload, status);
  return write({ ...next, requests: next.requests.map((x) => (x.id === id ? { ...x, status, reviewNote: note } : x)) });
}

export function saveAdmin(role: Role, name: string, email: string, adminRole: Role) {
  if (role !== 'bishop') return false;
  const s = read();
  return write({ ...s, admins: [...s.admins, { id: uid(), name, email, role: adminRole }] });
}

export function removeAdmin(role: Role, id: string) {
  if (role !== 'bishop') return false;
  const s = read();
  return write({ ...s, admins: s.admins.filter((a) => a.id !== id) });
}

export function slotSource(state: CmsState, slot: SlotId): string {
  const asset = state.media.find((m) => m.id === state.slots[slot]);
  return asset?.src ?? SLOTS[slot].src;
}
