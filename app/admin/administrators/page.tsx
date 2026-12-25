'use client';

import type { FormEvent } from 'react';
import { useRole, ROLE_NAME } from '@/components/admin/AdminShell';
import { AdminTitle } from '@/components/admin/ui';
import { removeAdmin, saveAdmin, useCms } from '@/lib/cms/store';
import type { Role } from '@/lib/cms/types';

export default function Administrators() {
  const role = useRole();
  const { admins } = useCms();

  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    if (saveAdmin(role, String(d.get('name')), String(d.get('email')), d.get('role') as Role)) e.currentTarget.reset();
  }

  return (
    <>
      <AdminTitle title="Administrators">A preview of account management. No invitations are sent and no access is granted until real sign-in is built.</AdminTitle>
      <form onSubmit={add} className="panel grid gap-4 p-5 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
        <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" className="input" required /></div>
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" className="input" required /></div>
        <div className="field"><label htmlFor="role">Role</label><select id="role" name="role" className="input" defaultValue="media">{(Object.keys(ROLE_NAME) as Role[]).map((r) => <option key={r} value={r}>{ROLE_NAME[r]}</option>)}</select></div>
        <button className="btn btn-crimson">Add</button>
      </form>
      {admins.length === 0 ? <p className="mt-6 text-muted">No administrators added in this preview.</p> : (
        <ul className="rows mt-6">
          {admins.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <span><strong>{a.name}</strong><span className="block text-sm text-muted">{a.email}, {ROLE_NAME[a.role]}</span></span>
              <button type="button" className="btn btn-line btn-sm" onClick={() => removeAdmin(role, a.id)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
