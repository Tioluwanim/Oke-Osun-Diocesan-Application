export type YouTubeSource = { type: 'video'; id: string } | { type: 'channel'; id: string };

/** Understands watch, youtu.be, live, embed and channel links. Returns null for anything else. */
export function parseYouTube(input: string): YouTubeSource | null {
  const v = input.trim();
  if (/^[\w-]{11}$/.test(v)) return { type: 'video', id: v };
  let url: URL;
  try { url = new URL(v); } catch { return null; }
  const host = url.hostname.replace(/^(www\.|m\.)/, '');
  const [first, second] = url.pathname.split('/').filter(Boolean);
  if (host === 'youtu.be') return /^[\w-]{11}$/.test(first ?? '') ? { type: 'video', id: first! } : null;
  if (host !== 'youtube.com' && host !== 'youtube-nocookie.com') return null;
  if (first === 'channel' && /^UC[\w-]{22}$/.test(second ?? '')) return { type: 'channel', id: second! };
  const id = first === 'watch' ? url.searchParams.get('v') : first === 'live' || first === 'embed' ? second : null;
  return id && /^[\w-]{11}$/.test(id) ? { type: 'video', id } : null;
}

export const embedUrl = (s: YouTubeSource) =>
  `https://www.youtube-nocookie.com/embed/${s.type === 'video' ? `${s.id}?` : `live_stream?channel=${s.id}&`}enablejsapi=1&rel=0&playsinline=1`;

export const watchUrl = (s: YouTubeSource) =>
  s.type === 'video' ? `https://www.youtube.com/watch?v=${s.id}` : `https://www.youtube.com/channel/${s.id}/live`;

/** A link to YouTube for URLs that cannot be embedded, such as @handle pages. */
export function safeYouTubeLink(input: string): string | null {
  const source = parseYouTube(input);
  if (source) return watchUrl(source);
  try {
    const url = new URL(input);
    return url.protocol === 'https:' && /^(www\.|m\.)?youtube\.com$/.test(url.hostname) ? url.href : null;
  } catch { return null; }
}
