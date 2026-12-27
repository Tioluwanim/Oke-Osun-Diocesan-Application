'use client';

import Image from 'next/image';
import type { SlotId } from '@/lib/cms/slots';
import { useSlot } from '@/lib/cms/SiteContent';

/** A photograph the Media Team can replace from the admin. Fills its parent. */
export default function SiteImage({ slot, sizes, priority, className = 'object-top' }: { slot: SlotId; sizes: string; priority?: boolean; className?: string }) {
  const { src, alt } = useSlot(slot);
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />;
}
