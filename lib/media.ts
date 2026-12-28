/** Shared by the public pages and the staff area. */
import type { Event } from '@/types';

export interface MediaItem {
  id: string;
  url: string;
  mediaType: 'image' | 'video';
  provider: 'cloudinary' | 'youtube' | 'gcs' | 'site';
  providerId: string;
  thumbnailUrl: string;
  title: string;
  alt: string;
  caption: string;
  album: string;
  credit: string;
  eventIds: string[];
  order: number;
  featured: boolean;
  duration: string;
  createdAt: string;
}

/** Fills the fields that records saved by an older content service do not have. */
export const asMedia = <T extends Partial<MediaItem>>(m: T) => ({
  id: '', url: '', mediaType: 'image' as const, provider: 'gcs' as const, providerId: '', thumbnailUrl: '', title: '', alt: '',
  caption: '', album: '', credit: '', eventIds: [] as string[], order: 0, featured: false, duration: '', createdAt: '', ...m,
});

export const POSTER_ALBUM = 'Poster';

/** Cloudinary picks the format and quality, and never enlarges. */
export const cloudinarySized = (url: string, width: number, quality?: number) =>
  url.replace('/image/upload/', `/image/upload/f_auto,q_${quality ?? 'auto'},c_limit,w_${width}/`);

export const thumbnail = (m: MediaItem) =>
  m.thumbnailUrl || (m.mediaType === 'video' ? `https://i.ytimg.com/vi/${m.providerId}/hqdefault.jpg` : m.url);

/** What is attached to one event, in gallery order. The poster is kept out of the gallery. */
export function eventMedia(media: MediaItem[], eventId: string) {
  const mine = media.filter((m) => m.eventIds.includes(eventId)).sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt));
  return {
    poster: mine.find((m) => m.mediaType === 'image' && m.album === POSTER_ALBUM),
    photos: mine.filter((m) => m.mediaType === 'image' && m.album !== POSTER_ALBUM),
    videos: mine.filter((m) => m.mediaType === 'video').sort((a, b) => Number(b.featured) - Number(a.featured)),
  };
}

/** An event shows its chosen picture, or else the attached poster. */
export const withPoster = (e: Event, media: MediaItem[]): Event => ({ ...e, image: e.image || eventMedia(media, e.id).poster?.url });
