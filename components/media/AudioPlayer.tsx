'use client';

import { useRef, useState } from 'react';

const clock = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');
const SPEEDS = [1, 1.25, 1.5, 0.75];

export default function AudioPlayer({ src, title }: { src: string; title: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [speed, setSpeed] = useState(0);

  const seek = (t: number) => { if (audio.current) audio.current.currentTime = t; };

  return (
    <div className="on-dark rounded-md bg-night p-5 text-white sm:p-7">
      <audio
        ref={audio} src={src} preload="metadata"
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onWaiting={() => setWaiting(true)} onPlaying={() => setWaiting(false)} onCanPlay={() => setWaiting(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setLength(e.currentTarget.duration)}
        onError={() => setFailed(true)}
      />
      {failed ? (
        <p role="alert">This recording could not be loaded. Check your connection and reload the page.</p>
      ) : (
        <>
          <input type="range" min={0} max={length || 0} step={1} value={time} onChange={(e) => seek(Number(e.target.value))} aria-label={`Position in ${title}`} aria-valuetext={`${clock(time)} of ${clock(length)}`} className="w-full accent-gold" />
          <div className="flex justify-between text-sm text-white/70"><span>{clock(time)}</span><span>{waiting ? 'Loading…' : clock(length)}</span></div>
          <div className="mt-4 flex items-center justify-center gap-3">
            <button type="button" onClick={() => seek(time - 15)} className="btn btn-line btn-sm">Back 15s</button>
            <button type="button" onClick={() => (playing ? audio.current?.pause() : audio.current?.play().catch(() => setFailed(true)))} className="btn btn-gold min-w-28">{playing ? 'Pause' : 'Play'}</button>
            <button type="button" onClick={() => seek(time + 30)} className="btn btn-line btn-sm">Skip 30s</button>
          </div>
          <button type="button" onClick={() => { const next = (speed + 1) % SPEEDS.length; setSpeed(next); if (audio.current) audio.current.playbackRate = SPEEDS[next]!; }} className="mx-auto mt-4 block text-sm font-bold text-turquoise">Speed {SPEEDS[speed]}×</button>
        </>
      )}
    </div>
  );
}
