import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { CheckAgain, PrintReceipt } from '@/components/giving/ResultActions';
import { givingEnabled, verify } from '@/lib/payments/server';
import { naira, type GiftResult } from '@/lib/payments/shared';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: 'Your gift', robots: { index: false, follow: false }, referrer: 'no-referrer' };
export const dynamic = 'force-dynamic';

const TONE = {
  success: { mark: '✓', colour: 'bg-teal', title: 'Thank you. Your gift was received.', text: 'May the Lord bless you. Keep this receipt for your records.' },
  pending: { mark: '…', colour: 'bg-[#9a6b00]', title: 'Your payment is still being confirmed', text: 'Please do not pay again yet. Wait a few minutes, then check again.' },
  failed: { mark: '×', colour: 'bg-crimson', title: 'The payment was not completed', text: 'Paystack reports that this payment did not go through. If money left your account, contact us with the reference below before trying again.' },
  unknown: { mark: '?', colour: 'bg-night', title: 'We cannot confirm this payment right now', text: 'This does not mean it failed. Check again shortly, and do not pay twice.' },
  missing: { mark: '?', colour: 'bg-night', title: 'No matching payment', text: 'There is no transaction for this link.' },
};

export default async function VerifyPage({ searchParams }: { searchParams: { reference?: string } }) {
  const reference = typeof searchParams.reference === 'string' ? searchParams.reference : '';
  let result: GiftResult | null = null;
  let state: keyof typeof TONE = 'missing';
  if (reference) {
    try {
      if (!givingEnabled()) state = 'unknown';
      else {
        result = await verify(reference);
        state = result?.status ?? 'missing';
      }
    } catch (e) {
      console.error('Paystack verify failed:', e);
      state = 'unknown';
    }
  }
  const tone = TONE[state];

  return (
    <section className="section bg-paper print:bg-white print:py-0">
      <div className="wrap max-w-xl">
        <div className="panel rise overflow-hidden shadow-xl print:shadow-none">
          <div className="p-8 text-center">
            <Image src="/images/crest.png" alt="" width={64} height={75} className="mx-auto h-20 w-auto" />
            <p aria-hidden="true" className={`mx-auto mt-6 grid h-14 w-14 place-items-center rounded-full text-3xl text-white print:hidden ${tone.colour}`}>{tone.mark}</p>
            <h1 className="mt-5 [font-size:clamp(1.75rem,4vw,2.5rem)]">{tone.title}</h1>
            <p className="mt-3 text-muted">{tone.text}</p>
          </div>

          {result ? (
            <div className="border-t-2 border-dashed border-line px-8 py-6">
              <h2 className="text-2xl">{state === 'success' ? 'Giving receipt' : 'Payment details'}</h2>
              {result.testMode && <p className="mt-2 font-bold text-crimson">Test transaction: no real money moved.</p>}
              <dl className="rows mt-4">
                {[
                  ['Amount', naira(result.amount)],
                  ['Towards', result.category],
                  ['Given by', result.donor],
                  ['Email', result.email],
                  ['Date', result.paidAt ? new Date(result.paidAt).toLocaleString('en-GB', { timeZone: 'Africa/Lagos', dateStyle: 'long', timeStyle: 'short' }) : ''],
                  ['Method', result.channel?.replaceAll('_', ' ') ?? ''],
                  ['Reference', result.reference],
                ].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 py-3"><dt className="text-muted">{k}</dt><dd className="min-w-0 break-all text-right font-bold">{v}</dd></div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-muted">Diocese of Oke-Osun. {SITE.address}. {SITE.phone}.</p>
            </div>
          ) : reference && state === 'unknown' && <p className="break-all border-t border-line px-8 py-4 text-center text-sm">Reference: <strong>{reference}</strong></p>}

          <div className="flex flex-wrap justify-center gap-3 border-t border-line p-6 print:hidden">
            {state === 'success' && <PrintReceipt />}
            {(state === 'pending' || state === 'unknown') && <CheckAgain />}
            {(state === 'failed' || state === 'missing') && <Link href="/support" className="btn btn-crimson">{state === 'failed' ? 'Try again' : 'Go to giving'}</Link>}
            <Link href="/contact" className="btn btn-line">Contact us</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
