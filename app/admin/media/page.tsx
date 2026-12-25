'use client';

import { useState, type FormEvent } from 'react';
import { useRole } from '@/components/admin/AdminShell';
import { AdminTitle, StatusTag } from '@/components/admin/ui';
import { addMedia, submitChange, useCms } from '@/lib/cms/store';
import { toDataUrl } from '@/lib/cms/image';
import type { MediaAsset } from '@/lib/cms/types';

const ALBUMS = ['Worship', 'Synod', 'Bishop', 'Youth', 'Women', 'Places', 'Website'];
const FULL = 'This browser has no room left to save. Use a smaller photo or clear old demo data.';

function Details({ asset }: { asset?: MediaAsset }) {
  return (
    <>
      <div className="field"><label htmlFor="caption">Caption</label><input id="caption" name="caption" className="input" defaultValue={asset?.caption} required /></div>
      <div className="field"><label htmlFor="alt">Description for screen readers</label><input id="alt" name="alt" className="input" defaultValue={asset?.alt} required /></div>
      <div className="field"><label htmlFor="album">Album</label><input id="album" name="album" list="albums" className="input" defaultValue={asset?.album ?? 'Worship'} required /></div>
      <datalist id="albums">{ALBUMS.map((a) => <option key={a} value={a} />)}</datalist>
    </>
  );
}

const values = (form: HTMLFormElement) => {
  const d = new FormData(form);
  return { caption: String(d.get('caption')), alt: String(d.get('alt')), album: String(d.get('album')) };
};

export default function MediaLibrary() {
  const role = useRole();
  const { media } = useCms();
  const [query, setQuery] = useState('');
  const [album, setAlbum] = useState('All');
  const [editing, setEditing] = useState<MediaAsset | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const shown = media.filter((m) => (album === 'All' || m.album === album) && `${m.caption} ${m.alt}`.toLowerCase().includes(query.toLowerCase()));
  const sent = role === 'bishop' ? 'Saved and published in this browser.' : 'Sent to the Bishop for approval.';

  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const file = (form.elements.namedItem('file') as HTMLInputElement).files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const ok = addMedia(role, { src: await toDataUrl(file), ...values(form) });
      setMessage(ok ? sent : FULL);
      if (ok) form.reset();
    } catch {
      setMessage('That file could not be read. Choose a JPG, PNG or WebP image.');
    }
    setBusy(false);
  }

  function edit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    const v = values(e.currentTarget);
    setMessage(submitChange(role, { kind: 'media-edit', assetId: editing.id, ...v }, `Caption update: ${v.caption}`) ? sent : FULL);
    setEditing(null);
  }

  return (
    <>
      <AdminTitle title="Media Library">Upload photos, describe them and organise them into albums.</AdminTitle>
      <p aria-live="polite" className="mb-4 font-bold text-teal">{message}</p>
      <div className="grid gap-8 xl:grid-cols-[22rem_1fr] xl:items-start">
        {editing ? (
          <form key={editing.id} onSubmit={edit} className="panel flex flex-col gap-4 p-5">
            <h2 className="text-2xl">Edit details</h2>
            <Details asset={editing} />
            <button className="btn btn-crimson">{role === 'bishop' ? 'Save changes' : 'Send for approval'}</button>
            <button type="button" className="btn btn-line" onClick={() => setEditing(null)}>Cancel</button>
          </form>
        ) : (
          <form onSubmit={upload} className="panel flex flex-col gap-4 p-5">
            <h2 className="text-2xl">Upload a photo</h2>
            <div className="field"><label htmlFor="file">Image file</label><input id="file" name="file" type="file" accept="image/jpeg,image/png,image/webp" className="input" required /></div>
            <Details />
            <button className="btn btn-crimson" disabled={busy}>{busy ? 'Preparing…' : role === 'bishop' ? 'Upload photo' : 'Upload for approval'}</button>
          </form>
        )}

        <div>
          <div className="mb-5 flex flex-wrap gap-3">
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search captions" aria-label="Search captions" className="input !w-64" />
            <select value={album} onChange={(e) => setAlbum(e.target.value)} aria-label="Album" className="input !w-auto">
              {['All', ...new Set(media.map((m) => m.album))].map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>
          {shown.length === 0 && <p className="text-muted">No photos match. Clear the search or choose another album.</p>}
          <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
            {shown.map((m) => (
              <li key={m.id} className="panel overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.src} alt={m.alt} className="aspect-[4/3] w-full object-cover object-top" />
                <div className="space-y-2 p-4">
                  <p className="font-bold">{m.caption}</p>
                  <p className="text-sm text-muted">{m.album}</p>
                  <div className="flex items-center justify-between gap-2">
                    <StatusTag status={m.status} />
                    <button type="button" className="link text-sm" onClick={() => { setEditing(m); window.scrollTo({ top: 0 }); }}>Edit details</button>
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
