/**
 * SERVER ONLY. "Live" is shown to visitors only when YouTube itself confirms it, which needs
 * YOUTUBE_API_KEY plus either YOUTUBE_CHANNEL_ID or a configured video. Costs about
 * 2 quota units a minute.
 */
import { publishedBroadcast } from '@/data/live';
import { getPublicContent } from '@/lib/cms/public';
import { parseYouTube } from './youtube';
import type { Broadcast, Recording } from './types';

async function youtube(path: string, params: Record<string, string>) {
  const query = new URLSearchParams({ ...params, key: process.env.YOUTUBE_API_KEY! });
  const res = await fetch(`https://www.googleapis.com/youtube/v3/${path}?${query}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(5000) });
  if (!res.ok) throw new Error(`YouTube ${path} returned ${res.status}`);
  return (await res.json()).items as any[];
}

export async function getBroadcast(): Promise<{ broadcast: Broadcast; confirmedLive: boolean; recordings: Recording[] }> {
  const published = (await getPublicContent()).broadcast;
  const broadcast = { ...(published ?? publishedBroadcast) };
  broadcast.url ||= process.env.YOUTUBE_LIVE_URL || publishedBroadcast.url;
  const source = parseYouTube(broadcast.url);
  const channel = process.env.YOUTUBE_CHANNEL_ID || (source?.type === 'channel' ? source.id : '');
  const none = { broadcast, confirmedLive: false, recordings: [] };
  if (!process.env.YOUTUBE_API_KEY || (!channel && source?.type !== 'video')) return none;

  try {
    const ids = channel
      ? (await youtube('playlistItems', { part: 'contentDetails', playlistId: `UU${channel.slice(2)}`, maxResults: '12' })).map((i) => i.contentDetails.videoId)
      : [];
    if (source?.type === 'video' && !ids.includes(source.id)) ids.push(source.id);
    if (!ids.length) return none;
    const videos = await youtube('videos', { part: 'snippet,liveStreamingDetails', id: ids.join(',') });
    const summary = (v: any): Recording => ({ videoId: v.id, title: v.snippet.title, date: v.liveStreamingDetails?.actualStartTime ?? v.snippet.publishedAt, thumbnail: v.snippet.thumbnails?.medium?.url ?? '' });
    const live = videos.find((v) => v.snippet.liveBroadcastContent === 'live' && (channel || v.id === source?.id));
    const upcoming = videos.find((v) => v.snippet.liveBroadcastContent === 'upcoming' && v.liveStreamingDetails?.scheduledStartTime);
    const recordings = videos.filter((v) => v.liveStreamingDetails?.actualEndTime).map(summary);
    const lagos = (iso: string) => new Date(new Date(iso).getTime() + 3600_000).toISOString().slice(0, 16);

    const active = live ?? upcoming;
    if (!active) return { broadcast: { ...broadcast, status: 'offline' }, confirmedLive: false, recordings };
    const same = source?.type === 'video' && source.id === active.id;
    return {
      confirmedLive: !!live,
      recordings,
      broadcast: {
        ...broadcast,
        status: live ? 'live' : 'upcoming',
        url: active.id,
        title: (same && broadcast.title) || active.snippet.title,
        description: (same && broadcast.description) || active.snippet.description.slice(0, 400),
        startsAt: lagos(active.liveStreamingDetails.actualStartTime ?? active.liveStreamingDetails.scheduledStartTime),
      },
    };
  } catch (e) {
    console.error(e);
    return none;
  }
}
