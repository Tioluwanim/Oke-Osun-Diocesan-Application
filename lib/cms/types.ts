import type { Broadcast } from '@/lib/live/types';

export type Role = 'bishop' | 'media';
export type Status = 'pending' | 'approved' | 'rejected';

export interface MediaAsset {
  id: string;
  url: string;
  alt: string;
  caption: string;
  album: string;
  status: Status;
}

export interface NewsFields { headline: string; summary: string; body: string; category: string; image: string }

export type ChangePayload =
  | { kind: 'media'; url: string; alt: string; caption: string; album: string }
  | { kind: 'media-edit'; assetId: string; alt: string; caption: string; album: string }
  | { kind: 'slot'; slot: string; url: string; alt: string }
  | ({ kind: 'broadcast' } & Broadcast)
  | ({ kind: 'news' } & NewsFields);

export interface ChangeRequest {
  id: string;
  payload: ChangePayload;
  summary: string;
  status: Status;
  submittedBy: 'admin' | 'media';
  submittedByName: string;
  submittedAt: string;
  reviewNote?: string;
  assetId?: string;
}

export interface CmsState {
  media: MediaAsset[];
  slots: Record<string, { url: string; alt: string }>;
  changes: ChangeRequest[];
  news: (NewsFields & { id: string; slug: string; date: string })[];
  broadcast: Broadcast | null;
}
