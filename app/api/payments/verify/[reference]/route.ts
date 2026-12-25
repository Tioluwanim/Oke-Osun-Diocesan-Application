import { NextResponse } from 'next/server';
import { givingEnabled, verify } from '@/lib/payments/server';

export const dynamic = 'force-dynamic';

export async function GET(_: Request, { params }: { params: { reference: string } }) {
  if (!givingEnabled()) return NextResponse.json({ error: 'Payments are not configured.' }, { status: 503 });
  try {
    const result = await verify(params.reference);
    return result ? NextResponse.json(result) : NextResponse.json({ error: 'Transaction not found.' }, { status: 404 });
  } catch (e) {
    console.error('Paystack verify failed:', e);
    return NextResponse.json({ error: 'Verification is temporarily unavailable.' }, { status: 502 });
  }
}
