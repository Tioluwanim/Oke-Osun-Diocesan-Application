import type { Broadcast } from '@/lib/live/types';

export type Role = 'bishop' | 'media';

export interface MediaAsset {
  id: string;
  src: string; // site path or data URL (demo uploads)
  alt: string;
  caption: string;
  album: string;
  uploadedBy: Role;
  createdAt: string;
  status: Status;
}

export type Status = 'pending' | 'approved' | 'rejected';

export type ChangePayload =
  | { kind: 'slot'; slot: string; assetId: string }
  | { kind: 'media'; assetId: string }
  | { kind: 'media-edit'; assetId: string; caption: string; alt: string; album: string }
  | { kind: 'broadcast'; broadcast: Broadcast }
  | { kind: 'announcement'; title: string; body: string };

export interface ChangeRequest {
  id: string;
  payload: ChangePayload;
  summary: string;
  submittedBy: Role;
  submittedAt: string;
  status: Status;
  reviewNote?: string;
}

export interface Admin { id: string; name: string; email: string; role: Role }

export interface CmsState {
  media: MediaAsset[];
  slots: Record<string, string>; // slot id -> approved asset id
  requests: ChangeRequest[];
  admins: Admin[];
  broadcast?: Broadcast; // approved preview for /live
}
