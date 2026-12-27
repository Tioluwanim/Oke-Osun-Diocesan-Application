'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AdminTitle } from '@/components/admin/ui';
import { api, approvedPhotos, useCms } from '@/lib/cms/store';
import { events as builtIn } from '@/data/events';
import { isoDateTime } from '@/lib/events/schema';
import { longDate } from '@/lib/format';
import type { Event } from '@/types';

/** A row is a saved record (`dbId`), a built-in entry, or both (a saved record that replaces one). */
type Row = Partial<Event> & { dbId?: string; category?: string; showOnWebsite?: boolean };

const to24 = (t?: string) => (t ? isoDateTime('d', t).match(/T(\d\d:\d\d)/)?.[1] ?? '' : '');
const to12 = (t: string) => (t ? `${Number(t.slice(0, 2)) % 12 || 12}:${t.slice(3)} ${Number(t.slice(0, 2)) < 12 ? 'AM' : 'PM'}` : '');

async function fetchRows(): Promise<Row[]> {
  const saved: any[] = [];
  for (let page = 1, pages = 1; page <= pages && page <= 10; page++) {
    const data = await api(`events?limit=100&page=${page}`);
    saved.push(...data.events);
    pages = data.pages;
  }
  const rows: Row[] = saved.map((e) => ({ ...e, dbId: e.id, id: e.slug || e.id }));
  const replaced = new Set(rows.map((r) => r.id));
  const rest = builtIn.filter((e) => !replaced.has(e.id)).map((e) => ({ ...e, showOnWebsite: true }));
  return [...rows, ...rest].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
}

export default function EventsDesk() {
  const state = useCms();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => fetchRows().then(setRows).catch((e) => setMessage(e.message)), []);
  useEffect(() => { load(); }, [load]);

  const edit = (row: Row) => { setMessage(''); setEditing(row); window.scrollTo({ top: 0 }); };

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const v = (k: string) => String(d.get(k) ?? '').trim();
    const lines = (k: string, type: 'Person' | 'PerformingGroup') => v(k).split('\n').map((n) => n.trim()).filter(Boolean).map((name) => ({ name, type }));
    const body = {
      title: v('title'), description: v('description'), date: v('date'), time: to12(v('time')), endDate: v('endDate'), endTime: to12(v('endTime')),
      eventStatus: v('eventStatus'), previousStartDate: v('previousStartDate'), attendanceMode: v('attendanceMode'), location: v('location'), address: v('address'),
      onlineUrl: v('onlineUrl'), image: v('image'), organizer: v('organizer'), performers: [...lines('people', 'Person'), ...lines('groups', 'PerformingGroup')],
      admission: v('admission'), ...(v('price') && { price: Number(v('price')) }), registrationUrl: v('registrationUrl'), registrationOpens: v('registrationOpens'),
      showOnWebsite: d.get('showOnWebsite') === 'on', slug: editing!.dbId ? editing!.slug ?? '' : editing!.id ?? '',
    };
    setBusy(true);
    try {
      await api(editing!.dbId ? `events/${editing!.dbId}` : 'events', { method: editing!.dbId ? 'PATCH' : 'POST', body });
      await load();
      setEditing(null);
      setMessage('Event saved.');
    } catch (err) {
      setMessage((err as Error).message);
    }
    setBusy(false);
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete “${row.title}”?`)) return;
    try {
      await api(`events/${row.dbId}`, { method: 'DELETE' });
      await load();
      setMessage('Event deleted.');
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  const field = (name: keyof Row, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field"><label htmlFor={name}>{label}</label><input id={name} name={name} className="input" defaultValue={String(editing?.[name] ?? '')} {...props} /></div>
  );
  const choose = (name: keyof Row, label: string, options: [string, string][]) => (
    <div className="field"><label htmlFor={name}>{label}</label>
      <select id={name} name={name} className="input" defaultValue={String(editing?.[name] ?? options[0]![0])}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
    </div>
  );
  const names = (type: string) => editing?.performers?.filter((p) => p.type === type).map((p) => p.name).join('\n') ?? '';
  const group = (title: string, children: React.ReactNode) => (
    <fieldset className="grid gap-4 border-t border-line pt-5 md:grid-cols-2"><legend className="pr-3 font-display text-xl">{title}</legend>{children}</fieldset>
  );

  if (editing) {
    return (
      <>
        <AdminTitle title={editing.id ? 'Edit event' : 'New event'}>Enter only what has been confirmed. Anything left empty is left off the website and out of Google.</AdminTitle>
        <form onSubmit={save} className="panel flex max-w-4xl flex-col gap-6 p-5 sm:p-7">
          {field('title', 'Title', { required: true, minLength: 3 })}
          <div className="field"><label htmlFor="description">Description</label><textarea id="description" name="description" rows={4} className="input" defaultValue={editing.description} /></div>
          {group('When', <>
            {field('date', 'Start date', { type: 'date', required: true })}
            <div className="field"><label htmlFor="time">Start time</label><input id="time" name="time" type="time" className="input" defaultValue={to24(editing.time)} /></div>
            {field('endDate', 'End date', { type: 'date' })}
            <div className="field"><label htmlFor="endTime">End time</label><input id="endTime" name="endTime" type="time" className="input" defaultValue={to24(editing.endTime)} /></div>
            {choose('eventStatus', 'Status', [['scheduled', 'Scheduled'], ['rescheduled', 'Rescheduled'], ['postponed', 'Postponed'], ['cancelled', 'Cancelled'], ['movedOnline', 'Moved online']])}
            {field('previousStartDate', 'Previous start date (if rescheduled)', { type: 'date' })}
          </>)}
          {group('Where', <>
            {choose('attendanceMode', 'Attendance', [['offline', 'In person'], ['online', 'Online'], ['mixed', 'In person and online']])}
            {field('location', 'Venue', { required: true })}
            {field('address', 'Street address and town')}
            {field('onlineUrl', 'Link to join online', { type: 'url', placeholder: 'https://' })}
          </>)}
          {group('Who', <>
            {field('organizer', 'Organiser', { placeholder: 'Diocesan Secretariat' })}
            <span />
            <div className="field"><label htmlFor="people">Speakers and ministers, one per line</label><textarea id="people" name="people" rows={3} className="input" defaultValue={names('Person')} /></div>
            <div className="field"><label htmlFor="groups">Choirs and groups, one per line</label><textarea id="groups" name="groups" rows={3} className="input" defaultValue={names('PerformingGroup')} /></div>
          </>)}
          {group('Attendance and registration', <>
            {choose('admission', 'Admission', [['', 'Not confirmed'], ['free', 'Free'], ['paid', 'Paid']])}
            {field('price', 'Price in naira (paid events)', { type: 'number', min: 0, step: 'any' })}
            {field('registrationUrl', 'Registration or ticket link', { placeholder: 'https://… or /programs/…' })}
            {field('registrationOpens', 'Registration opens', { type: 'date' })}
          </>)}
          {group('On the website', <>
            <div className="field"><label htmlFor="image">Picture</label>
              <select id="image" name="image" className="input" defaultValue={editing.image ?? ''}><option value="">No picture</option>{approvedPhotos(state).map((m) => <option key={m.url} value={m.url}>{m.caption}</option>)}</select>
            </div>
            <label className="flex items-center gap-3 self-end py-3 font-bold"><input type="checkbox" name="showOnWebsite" defaultChecked={editing.showOnWebsite ?? !editing.dbId} className="h-5 w-5" /> Show on the public website</label>
          </>)}
          {editing.id && <p className="text-sm text-muted">Page address: <Link href={`/events/${editing.id}`} className="link">/events/{editing.id}</Link></p>}
          {message && <p role="alert" className="font-bold text-crimson">{message}</p>}
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-crimson" disabled={busy}>{busy ? 'Saving…' : 'Save event'}</button>
            <button type="button" className="btn btn-line" onClick={() => { setEditing(null); setMessage(''); }}>Cancel</button>
          </div>
        </form>
      </>
    );
  }

  const shown = rows?.filter((r) => r.title?.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <AdminTitle title="Events">Add dates, venues and details. They drive the event pages and what Google is told about them.</AdminTitle>
      <p aria-live="polite" className="mb-4 font-bold text-teal">{message}</p>
      <div className="mb-5 flex flex-wrap gap-3">
        <button type="button" className="btn btn-crimson" onClick={() => edit({})}>New event</button>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search events" aria-label="Search events" className="input !w-64" />
      </div>
      {!shown ? <p className="text-muted">Loading events…</p> : shown.length === 0 ? <p className="text-muted">No events match.</p> : (
        <ul className="rows">
          {shown.map((r) => (
            <li key={r.dbId ?? r.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <span><strong>{r.title}</strong><span className="block text-sm text-muted">{longDate(r.date!)}, {r.location}{r.eventStatus === 'cancelled' && ', cancelled'}{!r.showOnWebsite && ', not on the website'}</span></span>
              <span className="flex gap-2">
                <button type="button" className="btn btn-line btn-sm" onClick={() => edit(r)}>Edit</button>
                {r.dbId && <button type="button" className="btn btn-line btn-sm" onClick={() => remove(r)}>Delete</button>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
