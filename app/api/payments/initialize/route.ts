import { NextResponse } from 'next/server';
import { givingEnabled, initialize } from '@/lib/payments/server';
import { validateGift, type GiftInput } from '@/lib/payments/shared';

export const dynamic = 'force-dynamic';
const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });

export async function POST(request: Request) {
  // Refuse posts from other websites.
  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== request.headers.get('host')) return error('Request refused.', 403);
  if (!givingEnabled()) return error('Online giving is not switched on yet. You have not been charged.', 503);

  const b = await request.json().catch(() => null);
  if (!b || typeof b !== 'object') return error('Invalid request.', 400);
  const text = (v: unknown) => (typeof v === 'string' ? v : '');
  const gift: GiftInput = {
    category: text(b.category) as GiftInput['category'],
    amount: typeof b.amount === 'number' ? b.amount : NaN,
    email: text(b.email).trim(),
    anonymous: b.anonymous === true,
    name: text(b.name),
    phone: text(b.phone),
    note: text(b.note),
  };
  const invalid = Object.values(validateGift(gift))[0];
  if (invalid) return error(invalid, 400);

  try {
    return NextResponse.json(await initialize(gift));
  } catch (e) {
    console.error('Paystack initialise failed:', e);
    return error('Checkout could not be started. You have not been charged. Please try again.', 502);
  }
}
