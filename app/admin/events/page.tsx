'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AdminTitle } from '@/components/admin/ui';
import { api, approvedPhotos, useCms } from '@/lib/cms/store';
import { fetchEventRows, type EventRow } from '@/lib/cms/events';
import EventView from '@/components/events/EventView';
import { withPoster } from '@/lib/media';
import { isoDateTime } from '@/lib/events/schema';
import { longDate } from '@/lib/format';
import type { Event, Participant, ProgrammeItem } from '@/types';

const to24 = (t?: string) => (t ? isoDateTime('d', t).match(/T(\d\d:\d\d)/)?.[1] ?? '' : '');
const to12 = (t: string) => (t ? `${Number(t.slice(0, 2)) % 12 || 12}:${t.slice(3)} ${Number(t.slice(0, 2)) < 12 ? 'AM' : 'PM'}` : '');

export default function EventsDesk() {
  const state = useCms();
  const [rows, setRows] = useState<EventRow[] | null>(null);
  const [editing, setEditing] = useState<EventRow | null>(null);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [people, setPeople] = useState<Participant[]>([]);
  const [programme, setProgramme] = useState<ProgrammeItem[]>([]);
  const [preview, setPreview] = useState<Event | null>(null);

  const load = useCallback(() => fetchEventRows().then(setRows).catch((e) => setMessage(e.message)), []);
  useEffect(() => { load(); }, [load]);

  const edit = (row: EventRow) => {
    setMessage(''); setPreview(null); setEditing(row); setPeople(row.participants ?? []); setProgramme(row.programme ?? []);
    window.scrollTo({ top: 0 });
  };

  const showPreview = (form: HTMLFormElement) => {
    const body = read(form);
    const id = editing!.id ?? 'preview';
    setPreview(withPoster({ ...body, id, slug: id, organizer: body.organizer || 'Diocesan Secretariat', registrationRequired: !!body.registrationUrl } as Event, state.media));
    setTimeout(() => document.getElementById('preview')?.scrollIntoView({ behavior: 'smooth' }));
  };

  function read(form: HTMLFormElement) {
    const d = new FormData(form);
    const v = (k: string) => String(d.get(k) ?? '').trim();
    const lines = (k: string, type: 'Person' | 'PerformingGroup') => v(k).split('\n').map((n) => n.trim()).filter(Boolean).map((name) => ({ name, type }));
    return {
      title: v('title'), description: v('description'), date: v('date'), time: to12(v('time')), endDate: v('endDate'), endTime: to12(v('endTime')),
      eventStatus: v('eventStatus'), previousStartDate: v('previousStartDate'), attendanceMode: v('attendanceMode'), location: v('location'), address: v('address'),
      onlineUrl: v('onlineUrl'), image: v('image'), organizer: v('organizer'), performers: [...lines('people', 'Person'), ...lines('groups', 'PerformingGroup')],
      admission: v('admission'), ...(v('price') && { price: Number(v('price')) }), registrationUrl: v('registrationUrl'), registrationOpens: v('registrationOpens'),
      theme: v('theme'), scripture: v('scripture'), featured: d.get('featured') === 'on',
      participants: people.filter((p) => p.name.trim()), programme: programme.filter((p) => p.title.trim() && p.date),
      showOnWebsite: d.get('showOnWebsite') === 'on', slug: editing!.dbId ? editing!.slug ?? '' : editing!.id ?? '',
    };
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = read(e.currentTarget);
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

  async function remove(row: EventRow) {
    if (!window.confirm(`Delete “${row.title}”?`)) return;
    try {
      await api(`events/${row.dbId}`, { method: 'DELETE' });
      await load();
      setMessage('Event deleted.');
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  const field = (name: keyof EventRow, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field"><label htmlFor={name}>{label}</label><input id={name} name={name} className="input" defaultValue={String(editing?.[name] ?? '')} {...props} /></div>
  );
  const choose = (name: keyof EventRow, label: string, options: [string, string][]) => (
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
          {group('Theme', <>{field('theme', 'Theme')}{field('scripture', 'Scripture', { placeholder: 'Genesis 1:26–28' })}</>)}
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
          <fieldset className="border-t border-line pt-5"><legend className="pr-3 font-display text-xl">Bishop, preacher and guests</legend>
            {people.map((p, i) => {
              const change = (patch: Partial<Participant>) => setPeople((list) => list.map((x, j) => (j === i ? { ...x, ...patch } : x)));
              return (
                <div key={i} className="mb-4 grid gap-3 border-b border-line pb-4 md:grid-cols-2">
                  <input aria-label="Name" placeholder="Name" value={p.name} onChange={(e) => change({ name: e.target.value })} className="input" />
                  <select aria-label="Role" value={p.role} onChange={(e) => change({ role: e.target.value as Participant['role'] })} className="input">
                    <option value="bishop">Diocesan Bishop</option><option value="preacher">Guest Preacher</option><option value="artist">Guest Artist</option><option value="other">Other</option>
                  </select>
                  <input aria-label="Office or note" placeholder="Office, confirmed (optional)" value={p.detail ?? ''} onChange={(e) => change({ detail: e.target.value })} className="input" />
                  <select aria-label="Photograph" value={p.photo ?? ''} onChange={(e) => change({ photo: e.target.value })} className="input">
                    <option value="">No photograph</option>{approvedPhotos(state).map((m) => <option key={m.url} value={m.url}>{m.caption}</option>)}
                  </select>
                  <button type="button" className="link justify-self-start text-sm" onClick={() => setPeople((list) => list.filter((_, j) => j !== i))}>Remove</button>
                </div>
              );
            })}
            <button type="button" className="btn btn-line btn-sm" onClick={() => setPeople((list) => [...list, { name: '', role: 'other' }])}>Add a person</button>
          </fieldset>
          <fieldset className="border-t border-line pt-5"><legend className="pr-3 font-display text-xl">Programme</legend>
            {programme.map((p, i) => {
              const change = (patch: Partial<ProgrammeItem>) => setProgramme((list) => list.map((x, j) => (j === i ? { ...x, ...patch } : x)));
              return (
                <div key={i} className="mb-4 grid gap-3 border-b border-line pb-4 md:grid-cols-2">
                  <input aria-label="Activity" placeholder="Activity" value={p.title} onChange={(e) => change({ title: e.target.value })} className="input md:col-span-2" />
                  <input aria-label="Date" type="date" value={p.date} onChange={(e) => change({ date: e.target.value })} className="input" />
                  <input aria-label="Last date, if it runs over several days" type="date" value={p.endDate ?? ''} onChange={(e) => change({ endDate: e.target.value })} className="input" />
                  <input aria-label="Time" placeholder="Time" value={p.time ?? ''} onChange={(e) => change({ time: e.target.value })} className="input" />
                  <input aria-label="Venue" placeholder="Venue (optional)" value={p.venue ?? ''} onChange={(e) => change({ venue: e.target.value })} className="input" />
                  <button type="button" className="link justify-self-start text-sm" onClick={() => setProgramme((list) => list.filter((_, j) => j !== i))}>Remove</button>
                </div>
              );
            })}
            <button type="button" className="btn btn-line btn-sm" onClick={() => setProgramme((list) => [...list, { date: editing.date ?? '', title: '' }])}>Add an activity</button>
          </fieldset>
          {group('Attendance and registration', <>
            {choose('admission', 'Admission', [['', 'Not confirmed'], ['free', 'Free'], ['paid', 'Paid']])}
            {field('price', 'Price in naira (paid events)', { type: 'number', min: 0, step: 'any' })}
            {field('registrationUrl', 'Registration or ticket link', { placeholder: 'https://… or /programs/…' })}
            {field('registrationOpens', 'Registration opens', { type: 'date' })}
          </>)}
          {group('On the website', <>
            <div className="field"><label htmlFor="image">Picture</label>
              <select id="image" name="image" className="input" defaultValue={editing.image ?? ''}><option value="">{'Poster from the Media Library, if any'}</option>{approvedPhotos(state).map((m) => <option key={m.url} value={m.url}>{m.caption}</option>)}</select>
            </div>
            <label className="flex items-center gap-3 self-end py-3 font-bold"><input type="checkbox" name="showOnWebsite" defaultChecked={editing.showOnWebsite ?? !editing.dbId} className="h-5 w-5" /> Show on the public website (leave unticked to keep a draft)</label>
            <label className="flex items-center gap-3 font-bold"><input type="checkbox" name="featured" defaultChecked={editing.featured} className="h-5 w-5" /> Feature as an important celebration</label>
          </>)}
          {editing.id && <p className="text-sm text-muted">Page address: <Link href={`/events/${editing.id}`} className="link">/events/{editing.id}</Link></p>}
          {message && <p role="alert" className="font-bold text-crimson">{message}</p>}
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-crimson" disabled={busy}>{busy ? 'Saving…' : 'Save event'}</button>
            <button type="button" className="btn btn-line" onClick={(e) => showPreview(e.currentTarget.form!)}>Preview</button>
            <button type="button" className="btn btn-line" onClick={() => { setEditing(null); setPreview(null); setMessage(''); }}>Cancel</button>
          </div>
        </form>
        {preview && (
          <section id="preview" aria-label="Preview" className="mt-10 border-4 border-dashed border-night/30 bg-white">
            <p className="bg-night p-4 font-bold text-white">Preview, not saved: {preview.title}, {preview.date && longDate(preview.date)}</p>
            <EventView event={preview} media={state.media.filter((m) => m.status === 'approved' && !m.hidden)} />
          </section>
        )}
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
              <span><strong>{r.title}</strong><span className="block text-sm text-muted">{longDate(r.date!)}, {r.location}{r.eventStatus === 'cancelled' && ', cancelled'}{r.featured && ', featured'}{!r.showOnWebsite && ', not on the website'}</span></span>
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
