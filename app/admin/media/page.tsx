'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRole } from '@/components/admin/AdminShell';
import { AdminTitle, StatusTag } from '@/components/admin/ui';
import { api, approvedPhotos, deleteMedia, submitChange, uploadImage, useCms } from '@/lib/cms/store';
import { fetchEventRows, type EventRow } from '@/lib/cms/events';
import { cloudinarySized, POSTER_ALBUM, thumbnail } from '@/lib/media';
import { longDate } from '@/lib/format';
import type { MediaAsset } from '@/lib/cms/types';

const ALBUMS = ['Worship', POSTER_ALBUM, 'Synod', 'Bishop', 'Youth', 'Women', 'Places', 'Website'];

function Details({ asset, video, events }: { asset?: MediaAsset; video: boolean; events: EventRow[] }) {
  const state = useCms();
  const text = (name: string, label: string, value = '', props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field"><label htmlFor={name}>{label}</label><input id={name} name={name} className="input" defaultValue={value} {...props} /></div>
  );
  return (
    <>
      {text('title', video ? 'Title' : 'Title (optional)', asset?.title, { required: video })}
      {text('caption', video ? 'Short description' : 'Caption', asset?.caption, { required: true })}
      {text('alt', 'Description for screen readers', asset?.alt, { required: true, minLength: 3 })}
      {text('album', `Album (choose “${POSTER_ALBUM}” for an event poster)`, asset?.album ?? 'Worship', { required: true, list: 'albums' })}
      <datalist id="albums">{ALBUMS.map((a) => <option key={a} value={a} />)}</datalist>
      {!video && text('credit', 'Photographer (optional)', asset?.credit)}
      <div className="field">
        <label htmlFor="eventIds">Events (hold Ctrl or ⌘ to choose several)</label>
        <select id="eventIds" name="eventIds" multiple size={5} className="input" defaultValue={asset?.eventIds ?? []}>
          {events.map((e) => <option key={e.id} value={e.id}>{e.title} ({e.date?.slice(0, 4)})</option>)}
          {asset?.eventIds.filter((id) => !events.some((e) => e.id === id)).map((id) => <option key={id} value={id}>{id}</option>)}
        </select>
      </div>
      {video && <>
        <div className="field"><label htmlFor="thumbnail">Thumbnail</label>
          <select id="thumbnail" name="thumbnail" className="input" defaultValue={asset?.thumbnailUrl ?? ''}>
            <option value="">YouTube’s own picture</option>
            {approvedPhotos(state).map((m) => <option key={m.url} value={m.url}>{m.caption}</option>)}
          </select>
        </div>
        {text('duration', 'Length, like 12:45 (optional)', asset?.duration, { pattern: '(\\d{1,2}:)?\\d{1,2}:\\d{2}' })}
      </>}
      {text('order', 'Position in gallery (lower shows first)', String(asset?.order ?? 0), { type: 'number', min: 0, max: 9999 })}
      <label className="flex items-center gap-3 font-bold"><input type="checkbox" name="featured" defaultChecked={asset?.featured} className="h-5 w-5" /> Feature this</label>
      <label className="flex items-center gap-3 font-bold"><input type="checkbox" name="hidden" defaultChecked={asset?.hidden} className="h-5 w-5" /> Keep off the public website</label>
    </>
  );
}

const values = (form: HTMLFormElement) => {
  const d = new FormData(form);
  const v = (k: string) => String(d.get(k) ?? '').trim();
  return {
    title: v('title'), caption: v('caption'), alt: v('alt'), album: v('album'), credit: v('credit'), thumbnail: v('thumbnail'), duration: v('duration'),
    order: Number(v('order')) || 0, eventIds: d.getAll('eventIds').map(String), featured: d.get('featured') === 'on', hidden: d.get('hidden') === 'on',
  };
};

export default function MediaLibrary() {
  const role = useRole();
  const { media } = useCms();
  const [events, setEvents] = useState<EventRow[]>([]);
  const [ready, setReady] = useState<boolean | null>(null);
  const [kind, setKind] = useState<'image' | 'video'>('image');
  const [filter, setFilter] = useState({ query: '', type: '', event: '', album: '', month: '' });
  const [editing, setEditing] = useState<MediaAsset | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState('');

  useEffect(() => {
    fetchEventRows().then(setEvents).catch(() => setMessage('The list of events could not be loaded.'));
    api<{ images: boolean }>('media/config').then((c) => setReady(c.images)).catch(() => setReady(false));
  }, []);

  const set = (key: keyof typeof filter) => (e: { target: { value: string } }) => setFilter((f) => ({ ...f, [key]: e.target.value }));
  const shown = media
    .filter((m) => (!filter.type || m.mediaType === filter.type) && (!filter.event || m.eventIds.includes(filter.event))
      && (!filter.album || m.album === filter.album) && (!filter.month || m.createdAt.startsWith(filter.month))
      && `${m.title} ${m.caption} ${m.alt} ${m.credit}`.toLowerCase().includes(filter.query.toLowerCase()))
    .sort((a, b) => (filter.event ? a.order - b.order : 0));

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const v = values(form);
    try {
      if (kind === 'video') {
        const url = (form.elements.namedItem('youtube') as HTMLInputElement).value.trim();
        setBusy('Saving…');
        setMessage(await submitChange({ kind: 'media', mediaType: 'video', url, ...v }, `New video: ${v.title}`));
      } else {
        const files = Array.from((form.elements.namedItem('file') as HTMLInputElement).files ?? []);
        let result = '';
        for (const [i, file] of files.entries()) {
          setBusy(files.length > 1 ? `Uploading ${i + 1} of ${files.length}…` : 'Uploading…');
          const caption = files.length > 1 ? `${v.caption} (${i + 1})` : v.caption;
          result = await submitChange({ kind: 'media', ...v, caption, order: v.order + i, ...(await uploadImage(file)) }, `New photo: ${caption}`);
        }
        setMessage(files.length > 1 ? `${files.length} photos: ${result}` : result);
      }
      form.reset();
    } catch (err) {
      setMessage((err as Error).message);
    }
    setBusy('');
  }

  async function edit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const form = e.currentTarget;
    const v = values(form);
    try {
      const file = (form.elements.namedItem('replacement') as HTMLInputElement | null)?.files?.[0];
      setBusy('Saving…');
      const uploaded = file ? await uploadImage(file) : undefined;
      if (uploaded && !('publicId' in uploaded)) throw new Error('Replacing a photo needs Cloudinary to be set up.');
      setMessage(await submitChange({ kind: 'media-edit', assetId: editing.id, ...v, ...uploaded }, `Media update: ${v.caption}`));
      setEditing(null);
    } catch (err) {
      setMessage((err as Error).message);
    }
    setBusy('');
  }

  async function remove(m: MediaAsset) {
    if (!window.confirm(`Delete “${m.caption}” for good? This cannot be undone.`)) return;
    try {
      await deleteMedia(m.id);
      setEditing(null);
      setMessage('Deleted.');
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  const select = (key: keyof typeof filter, label: string, options: [string, string][]) => (
    <select value={filter[key]} onChange={set(key)} aria-label={label} className="input !w-auto max-w-56">
      <option value="">{label}</option>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
    </select>
  );
  const months = [...new Set(media.map((m) => m.createdAt.slice(0, 7)).filter(Boolean))].sort().reverse();
  const canDelete = (m: MediaAsset) => role === 'bishop' || (m.status !== 'approved' && m.uploadedBy === 'media');

  return (
    <>
      <AdminTitle title="Media Library">Add photographs and YouTube videos, describe them, and attach them to events.</AdminTitle>
      {ready === false && <p className="panel mb-4 p-4 font-bold text-crimson">Cloudinary is not set up on the content service, so new photo uploads may fail. YouTube videos can still be added. See MEDIA_INFRASTRUCTURE.md.</p>}
      <p aria-live="polite" className="mb-4 font-bold text-teal">{message}</p>
      <div className="grid gap-8 xl:grid-cols-[22rem_1fr] xl:items-start">
        {editing ? (
          <form key={editing.id} onSubmit={edit} className="panel flex flex-col gap-4 p-5">
            <h2 className="text-2xl">Edit details</h2>
            {editing.mediaType === 'image' && <div className="field"><label htmlFor="replacement">Replace the photograph (optional)</label><input id="replacement" name="replacement" type="file" accept="image/jpeg,image/png,image/webp" className="input" /></div>}
            <Details asset={editing} video={editing.mediaType === 'video'} events={events} />
            <button className="btn btn-crimson" disabled={!!busy}>{busy || (role === 'bishop' ? 'Save changes' : 'Send for approval')}</button>
            <button type="button" className="btn btn-line" onClick={() => setEditing(null)}>Cancel</button>
            {canDelete(editing) && <button type="button" className="link self-start text-sm text-crimson" onClick={() => remove(editing)}>Delete from the library</button>}
          </form>
        ) : (
          <form onSubmit={add} className="panel flex flex-col gap-4 p-5">
            <div role="group" aria-label="What to add" className="flex gap-2">
              {(['image', 'video'] as const).map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={`btn btn-sm ${kind === k ? 'btn-crimson' : 'btn-line'}`}>{k === 'image' ? 'Photographs' : 'YouTube video'}</button>)}
            </div>
            {kind === 'image'
              ? <div className="field"><label htmlFor="file">Image files (JPG, PNG or WebP)</label><input id="file" name="file" type="file" multiple accept="image/jpeg,image/png,image/webp" className="input" required /></div>
              : <div className="field"><label htmlFor="youtube">YouTube link or video ID</label><input id="youtube" name="youtube" className="input" required placeholder="https://youtu.be/…" /></div>}
            <Details key={kind} video={kind === 'video'} events={events} />
            <button className="btn btn-crimson" disabled={!!busy}>{busy || (role === 'bishop' ? 'Publish' : 'Send for approval')}</button>
          </form>
        )}

        <div>
          <div className="mb-5 flex flex-wrap gap-3">
            <input type="search" value={filter.query} onChange={set('query')} placeholder="Search" aria-label="Search the library" className="input !w-52" />
            {select('type', 'Photos and videos', [['image', 'Photos'], ['video', 'Videos']])}
            {select('event', 'Any event', events.map((e) => [e.id!, `${e.title} (${e.date?.slice(0, 4)})`]))}
            {select('album', 'Any album', [...new Set(media.map((m) => m.album))].map((a) => [a, a]))}
            {select('month', 'Added any time', months.map((m) => [m, `Added ${longDate(`${m}-01`).replace(/^1 /, '')}`]))}
          </div>
          {shown.length === 0 && <p className="text-muted">{media.length ? 'Nothing matches. Clear a filter.' : 'Nothing has been added yet.'}</p>}
          <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {shown.map((m) => (
              <li key={m.id} className="panel overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url.includes('res.cloudinary.com') && !m.thumbnailUrl ? cloudinarySized(m.url, 480) : thumbnail(m)} alt={m.alt} loading="lazy" className="aspect-[4/3] w-full object-cover object-top" />
                <div className="space-y-2 p-4">
                  <p className="font-bold">{m.title || m.caption}</p>
                  <p className="text-sm text-muted">{m.mediaType === 'video' ? 'Video' : 'Photo'} in {m.album}{m.eventIds.length > 0 && `, ${m.eventIds.length} event${m.eventIds.length > 1 ? 's' : ''}`}{m.hidden && ', hidden'}</p>
                  <div className="flex items-center justify-between gap-2">
                    <StatusTag status={m.status} />
                    <button type="button" className="link text-sm" onClick={() => { setEditing(m); window.scrollTo({ top: 0 }); }}>Edit</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
