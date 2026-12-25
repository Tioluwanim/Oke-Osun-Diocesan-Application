export interface Broadcast {
  status: 'offline' | 'upcoming' | 'live';
  title: string;
  url: string; // YouTube video, live or channel URL, or an 11-character video ID
  description: string;
  startsAt: string; // "YYYY-MM-DDTHH:mm", Nigerian time
  thumbnail: string; // image path or data URL
  nextTitle: string;
  nextStartsAt: string;
}

export interface Recording { videoId: string; title: string; date: string; thumbnail: string }
