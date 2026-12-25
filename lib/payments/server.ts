/** SERVER ONLY. Holds the Paystack secret key; never import this from a client component. */
import { randomUUID } from 'crypto';
import { categoryLabel, type GiftInput, type GiftResult, type InitializeResponse } from './shared';

const PAYSTACK = 'https://api.paystack.co';
const PREFIX = 'OKO-';

export const givingEnabled = () => !!process.env.PAYSTACK_SECRET_KEY && !!siteUrl();
export const testMode = () => process.env.PAYSTACK_SECRET_KEY?.startsWith('sk_test_') ?? false;

/** Where Paystack returns the giver. Must be set explicitly in production. */
function siteUrl() {
  return process.env.SITE_URL?.replace(/\/$/, '') || (process.env.NODE_ENV !== 'production' ? 'http://localhost:3000' : '');
}

async function paystack(path: string, init?: RequestInit) {
  const res = await fetch(PAYSTACK + path, {
    ...init,
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`, 'Content-Type': 'application/json' },
  });
  return { ok: res.ok, status: res.status, body: await res.json() };
}

export async function initialize(gift: GiftInput): Promise<InitializeResponse> {
  const reference = PREFIX + randomUUID().replaceAll('-', '').toUpperCase();
  const amountKobo = gift.amount * 100;
  const { ok, body } = await paystack('/transaction/initialize', {
    method: 'POST',
    body: JSON.stringify({
      email: gift.email,
      amount: amountKobo,
      currency: 'NGN',
      reference,
      callback_url: `${siteUrl()}/support/verify`,
      metadata: {
        cancel_action: `${siteUrl()}/support?cancelled=1`,
        category: gift.category,
        expected_kobo: amountKobo,
        anonymous: gift.anonymous,
        donor_name: gift.anonymous ? '' : gift.name?.trim(),
        phone: gift.anonymous ? '' : gift.phone?.trim(),
        note: gift.note?.trim(),
      },
    }),
  });
  if (!ok || !body.status) throw new Error(body.message ?? 'Paystack rejected the request');
  return { authorizationUrl: body.data.authorization_url, reference };
}

/**
 * Asks Paystack what happened. Returns null for a reference that is not ours or does not exist.
 * Throws when Paystack cannot be reached, so callers never mistake "unknown" for "failed".
 */
export async function verify(reference: string): Promise<GiftResult | null> {
  if (!/^OKO-[A-F0-9]{32}$/.test(reference)) return null;
  const { ok, status, body } = await paystack(`/transaction/verify/${reference}`);
  if (status === 400 || status === 404) return null;
  if (!ok || !body.status) throw new Error('Verification unavailable');

  const d = body.data;
  const meta = (typeof d.metadata === 'string' ? JSON.parse(d.metadata || '{}') : d.metadata) ?? {};
  const matches = d.reference === reference && d.currency === 'NGN' && Number(meta.expected_kobo) === d.amount;
  const state: GiftResult['status'] =
    d.status === 'success' && matches ? 'success' : ['failed', 'abandoned', 'reversed'].includes(d.status) ? 'failed' : 'pending';
  const [user = '', domain = ''] = String(d.customer?.email ?? '').split('@');

  return {
    reference,
    status: state,
    amount: d.amount / 100,
    category: categoryLabel(meta.category),
    donor: meta.anonymous === true || meta.anonymous === 'true' ? 'Anonymous' : meta.donor_name || 'Not provided',
    email: domain ? `${user.slice(0, 2)}•••@${domain}` : '',
    paidAt: d.paid_at ?? undefined,
    channel: d.channel ?? undefined,
    testMode: d.domain === 'test',
  };
}
