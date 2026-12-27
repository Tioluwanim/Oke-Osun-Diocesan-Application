'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { AdminTitle } from '@/components/admin/ui';
import { api } from '@/lib/cms/store';

interface Account { id: string; fullName: string; email: string; role: 'admin' | 'media'; status: string; inviteAccepted?: boolean }
const NAMES = { admin: 'Bishop (Super Admin)', media: 'Media Team (Media Admin)' };

export default function Administrators() {
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [message, setMessage] = useState('');
  const [invite, setInvite] = useState<{ email: string; code: string } | null>(null);

  const load = useCallback(async () => {
    try {
      const [admins, media] = [await api('admin/users?role=admin&limit=200'), await api('admin/users?role=media&limit=200')];
      setAccounts([...admins.users, ...media.users]);
    } catch (err) {
      setMessage((err as Error).message);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  async function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    try {
      const data = await api('admin/users/invite', { method: 'POST', body });
      setInvite({ email: data.user.email, code: data.inviteToken });
      setMessage('');
      form.reset();
      await load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  async function setAccess(a: Account) {
    try {
      await api(`admin/users/${a.id}/${a.status === 'active' ? 'suspend' : 'approve'}`, { method: 'PATCH' });
      await load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <>
      <AdminTitle title="Administrators">Invite staff, and suspend access when someone leaves.</AdminTitle>
      <form onSubmit={add} className="panel grid gap-4 p-5 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
        <div className="field"><label htmlFor="fullName">Name</label><input id="fullName" name="fullName" className="input" required /></div>
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" className="input" required /></div>
        <div className="field"><label htmlFor="role">Role</label><select id="role" name="role" className="input" defaultValue="media"><option value="media">{NAMES.media}</option><option value="admin">{NAMES.admin}</option></select></div>
        <button className="btn btn-crimson">Invite</button>
      </form>
      {invite && (
        <div role="status" className="panel mt-4 p-5">
          <p>Give this code to <strong>{invite.email}</strong> privately. They enter it at <code>/admin/activate</code>. It is shown only now and lasts 7 days.</p>
          <p className="mt-3 select-all break-all rounded bg-paper p-3 font-bold">{invite.code}</p>
        </div>
      )}
      {message && <p role="alert" className="mt-4 font-bold text-crimson">{message}</p>}
      {!accounts ? <p className="mt-6 text-muted">Loading…</p> : (
        <ul className="rows mt-6">
          {accounts.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <span><strong>{a.fullName}</strong><span className="block text-sm text-muted">{a.email}, {NAMES[a.role]}{a.inviteAccepted === false ? ', invite not used yet' : a.status !== 'active' ? ', suspended' : ''}</span></span>
              <button type="button" className="btn btn-line btn-sm" onClick={() => setAccess(a)}>{a.status === 'active' ? 'Suspend' : 'Restore'}</button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
