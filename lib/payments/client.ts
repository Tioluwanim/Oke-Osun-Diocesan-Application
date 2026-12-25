'use client';

/** The only place the browser talks to the payments backend. */
import type { GiftInput, InitializeResponse } from './shared';

const BASE = process.env.NEXT_PUBLIC_PAYMENTS_API_URL ?? '/api/payments';

export async function initializeGift(gift: GiftInput): Promise<InitializeResponse> {
  const res = await fetch(`${BASE}/initialize`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(gift) });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.authorizationUrl) throw new Error(body?.error ?? 'Checkout could not be started. You have not been charged.');
  return body;
}
