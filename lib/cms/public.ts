/** SERVER ONLY. Approved website content from the content desk. */
import { publicGet } from '@/lib/backend';
import type { Broadcast } from '@/lib/live/types';
import type { NewsArticle } from '@/types';
import { asMedia, type MediaItem } from '@/lib/media';

export type Photo = MediaItem;
export interface PublicContent {
  slots: Record<string, { url: string; alt: string }>;
  media: Photo[];
  news: NewsArticle[];
  broadcast: Broadcast | null;
}

export const getPublicContent = async (): Promise<PublicContent> => {
  const content = (await publicGet<PublicContent>('/cms/public')) ?? { slots: {}, media: [], news: [], broadcast: null };
  return { ...content, media: content.media.map(asMedia) };
};
