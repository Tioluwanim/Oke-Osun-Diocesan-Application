'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, MotionConfig } from 'motion/react';
import { useCms } from '@/lib/cms/store';

interface Photo { src: string; alt: string; album: string; w: number; h: number }

const PHOTOS: Photo[] = [
  { src: '/images/hero3.png', alt: 'The Bishop with clergy and legal officers', album: 'Synod', w: 1093, h: 727 },
  { src: '/images/bishop.png', alt: 'The Bishop in cope and mitre', album: 'Bishop', w: 1023, h: 1537 },
  { src: '/images/hero5.png', alt: 'Women of the Diocese at worship', album: 'Worship', w: 1327, h: 883 },
  { src: '/images/hero1.png', alt: 'Cathedral of St Paul, Gbongan', album: 'Places', w: 715, h: 358 },
  { src: '/images/hero2.png', alt: 'The Bishop and his wife', album: 'Bishop', w: 507, h: 588 },
  { src: '/images/hero4.png', alt: 'Flyer: first session of the 12th Synod', album: 'Flyers', w: 994, h: 514 },
  { src: '/images/news3.png', alt: 'Flyer: 2026 Flower Service', album: 'Flyers', w: 547, h: 684 },
  { src: '/images/events.png', alt: 'Flyer: Diocesan Camp Glory 2022', album: 'Flyers', w: 889, h: 891 },
];

export default function GalleryGrid() {
  const { media } = useCms();
  const [album, setAlbum] = useState('All');
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  // Approved uploads made in this browser's admin preview join the built-in photos.
  const uploads: Photo[] = media
    .filter((m) => m.status === 'approved' && m.src.startsWith('data:'))
    .map((m) => ({ src: m.src, alt: m.alt, album: m.album || 'Uploads', w: 1200, h: 900 }));
  const all = [...uploads, ...PHOTOS];
  const albums = ['All', ...new Set(all.map((p) => p.album))];
  const shown = album === 'All' ? all : all.filter((p) => p.album === album);
  const photo = index === null ? null : shown[index];
  const step = (by: number) => setIndex((i) => (i === null ? i : (i + by + shown.length) % shown.length));

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (index !== null && !d.open) d.showModal();
    if (index === null && d.open) d.close();
  }, [index]);

  return (
    <MotionConfig reducedMotion="user">
      <div role="group" aria-label="Filter by album" className="mb-10 flex flex-wrap gap-2">
        {albums.map((a) => (
          <button key={a} type="button" aria-pressed={a === album} onClick={() => setAlbum(a)} className={`btn btn-sm ${a === album ? 'btn-crimson' : 'btn-line'}`}>{a}</button>
        ))}
      </div>

      <ul className="gap-4 sm:columns-2 lg:columns-3">
        {shown.map((p, i) => (
          <motion.li layout="position" key={p.src} className="mb-4 break-inside-avoid">
            <button type="button" onClick={() => setIndex(i)} className="zoom block w-full overflow-hidden bg-paper text-left">
              <Image src={p.src} alt={p.alt} width={p.w} height={p.h} unoptimized={p.src.startsWith('data:')} sizes="(max-width: 640px) 90vw, 420px" className="h-auto w-full" />
            </button>
          </motion.li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        onClose={() => setIndex(null)}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}
        aria-label="Photo viewer"
        className="on-dark m-auto w-[min(92vw,60rem)] bg-night p-4 text-white backdrop:bg-black/85"
      >
        {photo && (
          <>
            <motion.div key={photo.src} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative h-[68vh]">
              <Image src={photo.src} alt={photo.alt} fill unoptimized={photo.src.startsWith('data:')} sizes="92vw" className="object-contain" />
            </motion.div>
            <p className="py-3" aria-live="polite">{photo.alt}</p>
            <div className="flex justify-between gap-3">
              <div className="flex gap-2">
                <button type="button" className="btn btn-line btn-sm" onClick={() => step(-1)}>Previous</button>
                <button type="button" className="btn btn-line btn-sm" onClick={() => step(1)}>Next</button>
              </div>
              <button type="button" className="btn btn-gold btn-sm" onClick={() => setIndex(null)}>Close</button>
            </div>
          </>
        )}
      </dialog>
    </MotionConfig>
  );
}
