/** SERVER ONLY. Approved website content from the content desk. */
import { publicGet } from '@/lib/backend';
import type { Broadcast } from '@/lib/live/types';
import type { NewsArticle } from '@/types';

export interface Photo { url: string; alt: string; caption: string; album: string }
export interface PublicContent {
  slots: Record<string, { url: string; alt: string }>;
  media: Photo[];
  news: NewsArticle[];
  broadcast: Broadcast | null;
}

export const getPublicContent = async (): Promise<PublicContent> =>
  (await publicGet<PublicContent>('/cms/public')) ?? { slots: {}, media: [], news: [], broadcast: null };
