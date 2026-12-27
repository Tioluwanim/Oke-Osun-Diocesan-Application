'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { api } from '@/lib/cms/store';

export default function Activate() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    if (d.get('password') !== d.get('confirm')) return setError('The two passwords do not match.');
    setBusy(true);
    setError('');
    try {
      await api('session', { method: 'POST', body: { inviteToken: String(d.get('code')).trim(), password: d.get('password') } });
      window.location.assign('/admin');
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-night p-5">
      <form onSubmit={submit} className="panel flex w-full max-w-md flex-col gap-4 p-7 sm:p-9">
        <h1 className="text-3xl">Set your password</h1>
        <p className="text-muted">Enter the invite code you were given.</p>
        <div className="field"><label htmlFor="code">Invite code</label><input id="code" name="code" className="input" autoComplete="off" required /></div>
        <div className="field"><label htmlFor="password">New password</label><input id="password" name="password" type="password" minLength={8} autoComplete="new-password" className="input" required /></div>
        <div className="field"><label htmlFor="confirm">Repeat password</label><input id="confirm" name="confirm" type="password" autoComplete="new-password" className="input" required /></div>
        {error && <p role="alert" className="font-bold text-crimson">{error}</p>}
        <button className="btn btn-crimson" disabled={busy}>{busy ? 'Saving…' : 'Activate account'}</button>
        <Link href="/admin" className="link text-sm">Back to sign in</Link>
      </form>
    </div>
  );
}
