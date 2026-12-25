'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRole } from '@/components/admin/AdminShell';
import { AdminTitle, StatusTag } from '@/components/admin/ui';
import { submitChange, useCms } from '@/lib/cms/store';
import { publishedBroadcast } from '@/data/live';
import { parseYouTube, safeYouTubeLink } from '@/lib/live/youtube';
import type { Broadcast } from '@/lib/live/types';

export default function LiveManager() {
  const role = useRole();
  const { broadcast, media, requests } = useCms();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const current = broadcast ?? publishedBroadcast;
  const waiting = requests.some((r) => r.status === 'pending' && r.payload.kind === 'broadcast');

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const value = (k: keyof Broadcast) => String(d.get(k) ?? '').trim();
    const next: Broadcast = {
      status: value('status') as Broadcast['status'], title: value('title'), url: value('url'), description: value('description'),
      startsAt: value('startsAt'), thumbnail: value('thumbnail'), nextTitle: value('nextTitle'), nextStartsAt: value('nextStartsAt'),
    };
    setMessage('');
    if (next.url && !safeYouTubeLink(next.url)) return setError('Enter a YouTube video, live or channel link.');
    if (next.status === 'live' && !parseYouTube(next.url)) return setError('To mark it live, add a video, /live/ or /channel/ link that can play on the website.');
    if (next.status !== 'offline' && !next.title) return setError('Give the broadcast a title.');
    setError('');
    const ok = submitChange(role, { kind: 'broadcast', broadcast: next }, `Broadcast: ${next.title || 'off air'} (${next.status})`);
    setMessage(!ok ? 'The change could not be saved.' : role === 'bishop' ? 'Saved to the preview in this browser.' : 'Sent to the Bishop for approval.');
  }

  const input = (k: keyof Broadcast, label: string, type = 'text', placeholder = '') => (
    <div className="field"><label htmlFor={k}>{label}</label><input id={k} name={k} type={type} placeholder={placeholder} defaultValue={current[k]} className="input" /></div>
  );

  return (
    <>
      <AdminTitle title="Live Stream">Set up what the Watch live page shows. This is a browser-only preview: it does not publish to visitors. To publish today, edit <code>data/live.ts</code> or connect a YouTube channel.</AdminTitle>
      {waiting && <p className="mb-4 flex items-center gap-2"><StatusTag status="pending" /> <Link href="/admin/approvals" className="link">A broadcast change is waiting</Link></p>}
      <form key={JSON.stringify(current)} onSubmit={save} className="panel grid max-w-4xl gap-5 p-5 md:grid-cols-2">
        <div className="field"><label htmlFor="status">Status</label>
          <select id="status" name="status" defaultValue={current.status} className="input"><option value="offline">Off air</option><option value="upcoming">Coming up</option><option value="live">Live</option></select>
        </div>
        {input('title', 'Broadcast title')}
        {input('url', 'YouTube link or video ID', 'text', 'https://youtube.com/live/…')}
        {input('startsAt', 'Service date and time (Nigeria)', 'datetime-local')}
        <div className="field md:col-span-2"><label htmlFor="description">Description</label><textarea id="description" name="description" rows={3} defaultValue={current.description} className="input" /></div>
        <div className="field md:col-span-2"><label htmlFor="thumbnail">Thumbnail</label>
          <select id="thumbnail" name="thumbnail" defaultValue={current.thumbnail} className="input">
            <option value="">No thumbnail</option>
            {media.filter((m) => m.status === 'approved').map((m) => <option key={m.id} value={m.src}>{m.caption}</option>)}
          </select>
        </div>
        {input('nextTitle', 'Next broadcast title')}
        {input('nextStartsAt', 'Next broadcast date and time', 'datetime-local')}
        <div className="flex flex-wrap items-center gap-4 md:col-span-2">
          <button className="btn btn-crimson">{role === 'bishop' ? 'Save preview' : 'Send for approval'}</button>
          <Link href="/live" className="link">Open Watch live</Link>
          {error && <p role="alert" className="w-full font-bold text-crimson">{error}</p>}
          <p aria-live="polite" className="w-full font-bold text-teal">{message}</p>
        </div>
      </form>
    </>
  );
}
