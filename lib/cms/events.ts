'use client';

import { api } from './store';
import { events as builtIn } from '@/data/events';
import type { Event } from '@/types';

/** A row is a saved record (`dbId`), a built-in entry, or both (a saved record that replaces one). */
export type EventRow = Partial<Event> & { dbId?: string; category?: string; showOnWebsite?: boolean };

export async function fetchEventRows(): Promise<EventRow[]> {
  const saved: any[] = [];
  for (let page = 1, pages = 1; page <= pages && page <= 10; page++) {
    const data = await api(`events?limit=100&page=${page}`);
    saved.push(...data.events);
    pages = data.pages;
  }
  const rows: EventRow[] = saved.map((e) => ({ ...e, dbId: e.id, id: e.slug || e.id }));
  const replaced = new Set(rows.map((r) => r.id));
  const rest = builtIn.filter((e) => !replaced.has(e.id)).map((e) => ({ ...e, showOnWebsite: true }));
  return [...rows, ...rest].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
}
