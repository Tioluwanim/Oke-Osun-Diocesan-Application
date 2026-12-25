'use client';

import { useState } from 'react';
import EmptyState from './EmptyState';
import EventRows from './EventRows';
import { monthYear } from '@/lib/format';
import type { Event } from '@/types';

function ByMonth({ events }: { events: Event[] }) {
  const months = new Map<string, Event[]>();
  events.forEach((e) => months.set(monthYear(e.date), [...(months.get(monthYear(e.date)) ?? []), e]));
  return (
    <>
      {[...months].map(([month, list]) => (
        <div key={month} className="mt-12 grid gap-4 lg:grid-cols-[1fr_3fr]">
          <h3 className="self-start lg:sticky lg:top-28">{month}</h3>
          <EventRows events={list} />
        </div>
      ))}
    </>
  );
}

export default function EventsBrowser({ upcoming, past }: { upcoming: Event[]; past: Event[] }) {
  const [query, setQuery] = useState('');
  const [organiser, setOrganiser] = useState('All');
  const [showPast, setShowPast] = useState(upcoming.length === 0);
  const filtering = query.trim() !== '' || organiser !== 'All';
  const match = (e: Event) =>
    (organiser === 'All' || e.organizer === organiser) && `${e.title} ${e.location}`.toLowerCase().includes(query.trim().toLowerCase());
  const next = upcoming.filter(match);
  const before = past.filter(match);
  const organisers = ['All', ...new Set([...upcoming, ...past].map((e) => e.organizer))];

  return (
    <section className="section">
      <div className="wrap">
        <h2>{upcoming.length ? 'Upcoming events' : 'Events'}</h2>
        <div className="mt-8 flex flex-wrap items-end gap-4">
          <div className="field w-full sm:w-80">
            <label htmlFor="event-search">Search events or venues</label>
            <input id="event-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="input" />
          </div>
          <div className="field w-full sm:w-80">
            <label htmlFor="event-org">Organiser</label>
            <select id="event-org" value={organiser} onChange={(e) => setOrganiser(e.target.value)} className="input">
              {organisers.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
        </div>
        <p aria-live="polite" className="mt-3 text-sm text-muted">{next.length} upcoming, {before.length} past</p>

        {next.length > 0 ? <ByMonth events={next} /> : !filtering && <div className="mt-8"><EmptyState title="The next calendar is not published yet" message="Past events from the current itinerary are listed below." /></div>}

        {before.length > 0 && (
          <div className="mt-14 border-t-2 border-night pt-6">
            <button type="button" aria-expanded={showPast || filtering} onClick={() => setShowPast((v) => !v)} className="font-display text-3xl">
              Past events ({before.length}) <span aria-hidden="true">{showPast || filtering ? '−' : '+'}</span>
            </button>
            {(showPast || filtering) && <ByMonth events={before} />}
          </div>
        )}
        {filtering && next.length + before.length === 0 && <div className="mt-8"><EmptyState title="No events match" message="Clear the search or choose All organisers." /></div>}
      </div>
    </section>
  );
}
