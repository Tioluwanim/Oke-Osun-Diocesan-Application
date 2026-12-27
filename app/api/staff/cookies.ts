/** Staff tokens live only in httpOnly cookies, so page scripts can never read them. */
import { NextRequest, NextResponse } from 'next/server';
import { BACKEND } from '@/lib/backend';

export interface Tokens { accessToken: string; refreshToken: string }
export interface Refreshed extends Tokens { user: { fullName: string; email: string; role: string; status: string } }

const base = { httpOnly: true, sameSite: 'strict' as const, secure: process.env.NODE_ENV === 'production', path: '/api/staff' };

export function setTokens(res: NextResponse, t: Tokens) {
  res.cookies.set('sa', t.accessToken, { ...base, maxAge: 14 * 60 });
  res.cookies.set('sr', t.refreshToken, { ...base, maxAge: 30 * 86400 });
  return res;
}
export function clearTokens(res: NextResponse) {
  res.cookies.set('sa', '', { ...base, maxAge: 0 });
  res.cookies.set('sr', '', { ...base, maxAge: 0 });
  return res;
}

export const call = (path: string, init: RequestInit = {}) =>
  fetch(`${BACKEND}${path}`, { ...init, cache: 'no-store', signal: AbortSignal.timeout(20_000) });

export const postJson = (path: string, body: object) =>
  call(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export async function refresh(token: string): Promise<Refreshed | null> {
  const res = await postJson('/auth/refresh', { refresh_token: token });
  return res.ok ? res.json() : null;
}

/** Refuse changes sent from another website. */
export function sameOrigin(req: NextRequest) {
  const origin = req.headers.get('origin');
  return !!origin && new URL(origin).host === req.headers.get('host');
}

export const fail = (status: number, detail: string) => NextResponse.json({ detail }, { status });
