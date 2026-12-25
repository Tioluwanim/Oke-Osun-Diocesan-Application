'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion, MotionConfig } from 'motion/react';

export interface LightboxPhoto { src: string; alt: string }

/** Full-screen photo viewer: buttons, arrow keys, swipe and Escape. */
export default function Lightbox({ photos, index, onChange }: { photos: LightboxPhoto[]; index: number | null; onChange: (i: number | null) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = index === null ? null : photos[index];
  const step = (by: number) => index !== null && onChange((index + by + photos.length) % photos.length);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (index !== null && !d.open) d.showModal();
    if (index === null && d.open) d.close();
  }, [index]);

  return (
    <MotionConfig reducedMotion="user">
      <dialog
        ref={dialog}
        onClose={() => onChange(null)}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); }}
        aria-label="Photo viewer"
        data-lenis-prevent
        className="on-dark m-auto w-[min(94vw,64rem)] overflow-hidden bg-night p-4 text-white backdrop:bg-black/90"
      >
        {photo && (
          <>
            <motion.div
              key={photo.src}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 60) step(info.offset.x < 0 ? 1 : -1); }}
              className="relative h-[68vh] touch-pan-y"
            >
              <Image src={photo.src} alt={photo.alt} fill draggable={false} unoptimized={photo.src.startsWith('data:')} sizes="94vw" className="object-contain" />
            </motion.div>
            <p className="py-3" aria-live="polite">{photo.alt} <span className="text-white/60">({index! + 1} of {photos.length})</span></p>
            <div className="flex justify-between gap-3">
              <div className="flex gap-2">
                <button type="button" className="btn btn-line btn-sm" onClick={() => step(-1)}>Previous</button>
                <button type="button" className="btn btn-line btn-sm" onClick={() => step(1)}>Next</button>
              </div>
              <button type="button" className="btn btn-gold btn-sm" onClick={() => onChange(null)}>Close</button>
            </div>
          </>
        )}
      </dialog>
    </MotionConfig>
  );
}
