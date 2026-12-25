import type { Broadcast } from '@/lib/live/types';

/**
 * The published broadcast. Edit this (or set YOUTUBE_LIVE_URL) until a backend stores it.
 * Leave fields empty rather than guessing: an empty url shows the offline page.
 */
export const publishedBroadcast: Broadcast = {
  status: 'offline',
  title: '',
  url: '',
  description: '',
  startsAt: '',
  thumbnail: '',
  nextTitle: '',
  nextStartsAt: '',
};
