'use client';

import Image from 'next/image';
import { SLOTS, type SlotId } from '@/lib/cms/slots';
import { useCms } from '@/lib/cms/store';

/** A photograph the Media Team can replace from the admin. Fills its parent. */
export default function SiteImage({ slot, sizes, priority, className = 'object-top' }: { slot: SlotId; sizes: string; priority?: boolean; className?: string }) {
  const state = useCms();
  const asset = state.media.find((m) => m.id === state.slots[slot]);
  const src = asset?.src ?? SLOTS[slot].src;
  return (
    <Image
      src={src}
      alt={asset?.alt ?? SLOTS[slot].alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={src.startsWith('data:')}
      className={`object-cover ${className}`}
    />
  );
}
