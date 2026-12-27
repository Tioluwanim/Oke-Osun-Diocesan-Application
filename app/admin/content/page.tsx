'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRole } from '@/components/admin/AdminShell';
import { AdminTitle, StatusTag } from '@/components/admin/ui';
import { api, approvedPhotos, loadCms, submitChange, useCms } from '@/lib/cms/store';
import { longDate } from '@/lib/format';
import type { NewsFields } from '@/lib/cms/types';

export default function NewsDesk() {
  const role = useRole();
  const state = useCms();
  const [message, setMessage] = useState('');
  const waiting = state.changes.filter((r) => r.payload.kind === 'news' && r.status !== 'approved');

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as unknown as NewsFields;
    try {
      setMessage(await submitChange({ kind: 'news', ...d }, `News: ${d.headline}`));
      form.reset();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  async function remove(id: string) {
    try {
      await api(`cms/news/${id}`, { method: 'DELETE' });
      await loadCms();
      setMessage('Story removed.');
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <>
      <AdminTitle title="News">Write diocesan news. {role === 'media' && 'The Bishop approves it before it appears.'}</AdminTitle>
      <p aria-live="polite" className="mb-4 font-bold text-teal">{message}</p>
      <div className="grid gap-8 xl:grid-cols-2 xl:items-start">
        <form onSubmit={save} className="panel flex flex-col gap-4 p-5">
          <div className="field"><label htmlFor="headline">Headline</label><input id="headline" name="headline" className="input" minLength={5} maxLength={160} required /></div>
          <div className="field"><label htmlFor="summary">Summary</label><textarea id="summary" name="summary" rows={2} className="input" minLength={10} maxLength={300} required /></div>
          <div className="field"><label htmlFor="body">Story</label><textarea id="body" name="body" rows={10} className="input" minLength={20} required /></div>
          <div className="field"><label htmlFor="category">Category</label><input id="category" name="category" className="input" defaultValue="Diocesan News" required /></div>
          <div className="field"><label htmlFor="image">Picture</label>
            <select id="image" name="image" className="input"><option value="">No picture</option>{approvedPhotos(state).map((m) => <option key={m.url} value={m.url}>{m.caption}</option>)}</select>
          </div>
          <button className="btn btn-crimson">{role === 'bishop' ? 'Publish' : 'Send for approval'}</button>
        </form>
        <div>
          <h2 className="text-2xl">Published</h2>
          {state.news.length === 0 ? <p className="mt-3 text-muted">Nothing has been published from here yet.</p> : (
            <ul className="rows mt-4">
              {state.news.map((n) => (
                <li key={n.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <span><Link href={`/news/${n.slug}`} className="link">{n.headline}</Link><span className="block text-sm text-muted">{longDate(n.date)}</span></span>
                  {role === 'bishop' && <button type="button" className="btn btn-line btn-sm" onClick={() => remove(n.id)}>Remove</button>}
                </li>
              ))}
            </ul>
          )}
          {waiting.length > 0 && (
            <>
              <h2 className="mt-10 text-2xl">Submitted</h2>
              <ul className="rows mt-4">{waiting.map((r) => <li key={r.id} className="flex items-center justify-between gap-3 py-3">{r.summary}<StatusTag status={r.status} /></li>)}</ul>
            </>
          )}
        </div>
      </div>
    </>
  );
}
