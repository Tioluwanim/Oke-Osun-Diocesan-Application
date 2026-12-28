import type { Broadcast } from '@/lib/live/types';
import type { MediaItem } from '@/lib/media';

export type Role = 'bishop' | 'media';
export type Status = 'pending' | 'approved' | 'rejected';

export type MediaAsset = MediaItem & { status: Status; hidden?: boolean; uploadedBy?: string };

export interface MediaDetails {
  alt: string;
  caption: string;
  album: string;
  title?: string;
  credit?: string;
  eventIds?: string[];
  order?: number;
  featured?: boolean;
  hidden?: boolean;
  thumbnail?: string;
  duration?: string;
}

export interface NewsFields { headline: string; summary: string; body: string; category: string; image: string }

export type ChangePayload =
  | ({ kind: 'media'; mediaType?: 'image' | 'video'; url?: string; publicId?: string } & MediaDetails)
  | ({ kind: 'media-edit'; assetId: string; publicId?: string; url?: string } & MediaDetails)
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
