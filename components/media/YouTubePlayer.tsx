'use client';

import { useEffect, useRef, useState } from 'react';
import { embedUrl, watchUrl, type YouTubeSource } from '@/lib/live/youtube';

declare global {
  interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void }
}

let api: Promise<any> | null = null;
function loadApi() {
  api ??= new Promise((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT);
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { api = null; reject(new Error('blocked')); };
    document.head.appendChild(s);
  });
  return api;
}

type State = 'loading' | 'ready' | 'buffering' | 'ended' | 'error' | 'slow';

/** A YouTube embed with loading, buffering, ended and failure states. */
export default function YouTubePlayer({ source, title }: { source: YouTubeSource; title: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [state, setState] = useState<State>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState('loading');
    const timeout = setTimeout(() => setState((s) => (s === 'loading' ? 'slow' : s)), 12000);
    loadApi().then((YT) => {
      if (cancelled || !frame.current) return;
      new YT.Player(frame.current, {
        events: {
          onReady: () => setState('ready'),
          onError: () => setState('error'),
          onStateChange: (e: { data: number }) => setState(e.data === 3 ? 'buffering' : e.data === 0 ? 'ended' : 'ready'),
        },
      });
    }).catch(() => setState('slow'));
    return () => { cancelled = true; clearTimeout(timeout); };
  }, [source.id, attempt]);

  const problem = state === 'error' || state === 'slow';

  return (
    <div>
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        <iframe key={`${source.id}-${attempt}`} ref={frame} src={embedUrl(source)} title={title} className="absolute inset-0 h-full w-full" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
        {state === 'loading' && <div className="pointer-events-none absolute inset-0 grid place-items-center bg-night text-white"><p className="animate-pulse font-bold">Loading the player…</p></div>}
        {problem && (
          <div role="alert" className="on-dark absolute inset-0 flex flex-col items-center justify-center gap-4 bg-night/95 p-4 text-center text-white">
            <p className="font-display text-xl sm:text-3xl">{state === 'error' ? 'This video cannot be played here' : 'The player is taking too long'}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => setAttempt((a) => a + 1)} className="btn btn-line btn-sm">Try again</button>
              <a href={watchUrl(source)} target="_blank" rel="noopener noreferrer" className="btn btn-gold btn-sm">Watch on YouTube</a>
            </div>
          </div>
        )}
      </div>
      <p aria-live="polite" className="sr-only">{state === 'buffering' ? 'Buffering' : state === 'ended' ? 'Video ended' : ''}</p>
    </div>
  );
}
