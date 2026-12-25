'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';

export function CheckAgain() {
  const router = useRouter();
  const [busy, start] = useTransition();
  return <button type="button" disabled={busy} onClick={() => start(() => router.refresh())} className="btn btn-crimson">{busy ? 'Checking…' : 'Check again'}</button>;
}

export function PrintReceipt() {
  return <button type="button" onClick={() => window.print()} className="btn btn-crimson">Print or save receipt</button>;
}
