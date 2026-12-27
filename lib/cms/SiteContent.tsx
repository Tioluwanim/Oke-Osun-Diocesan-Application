'use client';

import { createContext, useContext } from 'react';
import type { Photo } from './public';
import { SLOTS, type SlotId } from './slots';

export interface SiteContentValue { slots: Record<string, { url: string; alt: string }>; media: Photo[] }

const Context = createContext<SiteContentValue>({ slots: {}, media: [] });

export const SiteContentProvider = ({ value, children }: { value: SiteContentValue; children: React.ReactNode }) => (
  <Context.Provider value={value}>{children}</Context.Provider>
);

export const useSiteContent = () => useContext(Context);

/** The approved replacement for a slot, or the built-in photograph. */
export function useSlot(slot: SlotId) {
  const chosen = useContext(Context).slots[slot];
  return { src: chosen?.url ?? SLOTS[slot].src, alt: chosen?.alt || SLOTS[slot].alt };
}
