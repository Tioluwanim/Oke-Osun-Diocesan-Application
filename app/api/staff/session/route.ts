import { NextRequest, NextResponse } from 'next/server';
import { BACKEND } from '@/lib/backend';
import { call, clearTokens, fail, postJson, refresh, sameOrigin, setTokens, type Refreshed } from '../cookies';

export const dynamic = 'force-dynamic';

const staff = (u: Refreshed['user']) => ['admin', 'media'].includes(u.role) && u.status === 'active';

/** Rotating the refresh token is how the service tells us who is signed in. */
async function start(token: string) {
  const session = await refresh(token);
  if (!session) return clearTokens(fail(401, 'Please sign in.'));
  if (!staff(session.user)) return clearTokens(fail(403, 'This account does not have access to the staff area.'));
  const { fullName, email, role } = session.user;
  return setTokens(NextResponse.json({ user: { fullName, email, role } }), session);
}

export async function GET(req: NextRequest) {
  if (!BACKEND) return fail(503, 'not-configured');
  const token = req.cookies.get('sr')?.value;
  if (!token) return fail(401, 'Please sign in.');
  try { return await start(token); } catch { return fail(502, 'The content service cannot be reached. Try again shortly.'); }
}

export async function POST(req: NextRequest) {
  if (!BACKEND) return fail(503, 'not-configured');
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  try {
    const { email, password, inviteToken } = await req.json();
    const res = inviteToken
      ? await postJson('/auth/complete-invite', { invite_token: inviteToken, password })
      : await postJson('/auth/login', { email, password });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return fail(res.status, res.status === 429 ? 'Too many attempts. Wait a minute and try again.' : typeof data.detail === 'string' ? data.detail : 'Check the details and try again.');
    if (!data.refreshToken) return fail(403, 'Your account is waiting for approval.');
    return await start(data.refreshToken);
  } catch {
    return fail(502, 'The content service cannot be reached. Try again shortly.');
  }
}

export async function DELETE(req: NextRequest) {
  if (!sameOrigin(req)) return fail(403, 'Request refused.');
  const token = req.cookies.get('sr')?.value;
  if (token && BACKEND) await call('/auth/logout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: token }) }).catch(() => {});
  return clearTokens(NextResponse.json({ ok: true }));
}
