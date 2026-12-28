'use client';

import { useState } from 'react';
import Img from '@/components/media/Img';
import Lightbox from '@/components/media/Lightbox';
import { cloudinarySized, thumbnail, type MediaItem } from '@/lib/media';
import { embedUrl, watchUrl } from '@/lib/live/youtube';

export function Photographs({ photos }: { photos: MediaItem[] }) {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <>
      <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {photos.map((p, i) => (
          <li key={p.id}>
            <figure>
              <button type="button" onClick={() => setIndex(i)} className="zoom relative block aspect-[4/3] w-full overflow-hidden bg-paper">
                <Img src={p.url} alt={p.alt} fill sizes="(max-width: 768px) 50vw, 300px" className="object-cover" />
              </button>
              <figcaption className="mt-2 text-sm">{p.caption}{p.credit && <span className="block text-muted">Photograph: {p.credit}</span>}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <Lightbox photos={photos.map((p) => ({ src: p.url.includes('res.cloudinary.com') ? cloudinarySized(p.url, 2000) : p.url, alt: p.alt }))} index={index} onChange={setIndex} />
    </>
  );
}

/** Nothing is loaded from YouTube until the viewer presses play. */
function Video({ video }: { video: MediaItem }) {
  const [playing, setPlaying] = useState(false);
  const source = { type: 'video', id: video.providerId } as const;
  const name = video.title || video.caption;
  return (
    <figure>
      <div className="relative aspect-video overflow-hidden bg-night">
        {playing ? (
          <iframe src={`${embedUrl(source)}&autoplay=1`} title={name} className="absolute inset-0 h-full w-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="zoom absolute inset-0 block w-full" aria-label={`Play ${name}`}>
            <Img src={thumbnail(video)} alt="" fill sizes="(max-width: 768px) 100vw, 560px" className="object-cover" />
            <span className="btn btn-gold btn-sm absolute bottom-3 left-3">Play{video.duration && ` (${video.duration})`}</span>
          </button>
        )}
      </div>
      <figcaption className="mt-3">
        <strong className="block font-display text-xl">{name}</strong>
        {video.title && video.caption !== video.title && <span className="block text-muted">{video.caption}</span>}
        <a href={watchUrl(source)} target="_blank" rel="noopener noreferrer" className="link text-sm">Watch on YouTube</a>
      </figcaption>
    </figure>
  );
}

export function Videos({ videos }: { videos: MediaItem[] }) {
  return <ul className="mt-8 grid gap-8 md:grid-cols-2">{videos.map((v) => <li key={v.id}><Video video={v} /></li>)}</ul>;
}
