/**
 * Passes staff requests to FastAPI with the signed-in token. Only the listed paths are
 * forwarded, and FastAPI checks the role again on every one.
 */
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { BACKEND } from '@/lib/backend';
import { call, fail, refresh, sameOrigin, setTokens, type Tokens } from '../cookies';

export const dynamic = 'force-dynamic';

const ID = '[a-f0-9]{24}';
const ALLOWED = new RegExp(`^(cms/(state|changes(/${ID}/review)?|news/${ID})|events(/${ID})?|admin/users(/invite|/${ID}/(approve|suspend|role))?|uploads|media/(config|sign|${ID}))$`);

async function handle(req: NextRequest, { params }: { params: { path: string[] } }) {
  const path = params.path.join('/');
  if (!BACKEND) return fail(503, 'not-configured');
  if (!ALLOWED.test(path)) return fail(404, 'Not found');
  const changes = req.method !== 'GET';
  if (changes && !sameOrigin(req)) return fail(403, 'Request refused.');

  // FastAPI's list routes end in a slash.
  const target = `/${path}${path === 'events' ? '/' : ''}${req.nextUrl.search}`;
  const body = changes ? await req.arrayBuffer() : undefined;
  const type = req.headers.get('content-type');
  const send = (token: string) => call(target, { method: req.method, body, headers: { Authorization: `Bearer ${token}`, ...(type && { 'Content-Type': type }) } });

  try {
    let access = req.cookies.get('sa')?.value;
    let renewed: Tokens | null = null;
    let res = access ? await send(access) : null;
    if (!res || res.status === 401) {
      const token = req.cookies.get('sr')?.value;
      renewed = token ? await refresh(token) : null;
      if (!renewed) return fail(401, 'Your session has ended. Sign in again.');
      res = await send(renewed.accessToken);
    }
    if (changes && res.ok) {
      revalidatePath('/', 'layout'); // show published changes at once
      revalidatePath('/sitemap.xml');
    }
    const out = new NextResponse(await res.arrayBuffer(), { status: res.status, headers: { 'Content-Type': res.headers.get('content-type') ?? 'application/json' } });
    return renewed ? setTokens(out, renewed) : out;
  } catch {
    return fail(502, 'The content service cannot be reached. Try again shortly.');
  }
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
