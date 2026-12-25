'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRole } from '@/components/admin/AdminShell';
import { AdminTitle } from '@/components/admin/ui';
import { submitChange, useCms } from '@/lib/cms/store';

export default function ContentDesk() {
  const role = useRole();
  const { requests } = useCms();
  const [message, setMessage] = useState('');
  const drafts = requests.filter((r) => r.payload.kind === 'announcement');

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    const title = String(d.get('title'));
    const ok = submitChange(role, { kind: 'announcement', title, body: String(d.get('body')) }, `Announcement: ${title}`);
    setMessage(ok ? 'Draft saved in this browser. It does not appear on the public website yet.' : 'The draft could not be saved.');
    if (ok) form.reset();
  }

  return (
    <>
      <AdminTitle title="Content">Draft announcements. Publishing news, sermons and programmes needs the backend; today they are edited in the <code>data</code> folder.</AdminTitle>
      <div className="grid gap-8 xl:grid-cols-2">
        <form onSubmit={save} className="panel flex flex-col gap-4 p-5">
          <div className="field"><label htmlFor="title">Title</label><input id="title" name="title" className="input" required /></div>
          <div className="field"><label htmlFor="body">Announcement</label><textarea id="body" name="body" rows={8} className="input" required /></div>
          <button className="btn btn-crimson">Save draft</button>
          <p aria-live="polite" className="font-bold text-teal">{message}</p>
        </form>
        <div>
          <h2 className="text-2xl">Drafts</h2>
          {drafts.length === 0 ? <p className="mt-3 text-muted">No drafts yet.</p> : <ul className="rows mt-4">{drafts.map((r) => <li key={r.id} className="py-3">{r.summary}</li>)}</ul>}
          <p className="mt-8"><Link href="/admin/approvals" className="link">Read drafts in the Approval Center</Link></p>
        </div>
      </div>
    </>
  );
}
