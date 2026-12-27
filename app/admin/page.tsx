'use client';

import Link from 'next/link';
import { useRole } from '@/components/admin/AdminShell';
import { AdminTitle, StatusTag } from '@/components/admin/ui';
import { useCms } from '@/lib/cms/store';
import { longDate } from '@/lib/format';

export default function AdminHome() {
  const role = useRole();
  const { media, changes: requests, slots } = useCms();
  const pending = requests.filter((r) => r.status === 'pending').length;
  const figures = [
    [pending, 'waiting for approval', '/admin/approvals'],
    [media.length, 'uploaded photos', '/admin/media'],
    [Object.keys(slots).length, 'website images replaced', '/admin/appearance'],
  ] as const;

  return (
    <>
      <AdminTitle title={role === 'bishop' ? 'Welcome, Bishop' : 'Media Team desk'}>
        {role === 'bishop' ? 'Review proposed changes and manage the diocesan website.' : 'Upload photos, write captions and propose new website images. The Bishop approves them.'}
      </AdminTitle>
      <div className="panel grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {figures.map(([n, label, href]) => (
          <Link key={href} href={href} className="p-6 hover:bg-paper"><span className="block font-display text-5xl text-crimson">{n}</span>{label}</Link>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/admin/media" className="btn btn-crimson">Upload a photo</Link>
        <Link href="/admin/appearance" className="btn btn-line">Replace a website image</Link>
      </div>
      <h2 className="mt-12 text-2xl">Recent changes</h2>
      {requests.length === 0 ? <p className="mt-3 text-muted">Nothing has been changed yet.</p> : (
        <ul className="rows mt-4">
          {requests.slice(0, 8).map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><span>{r.summary}<span className="block text-sm text-muted">{longDate(r.submittedAt)}</span></span><StatusTag status={r.status} /></li>
          ))}
        </ul>
      )}
    </>
  );
}
