'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import Notice from '@/components/ui/Notice';
import { initializeGift } from '@/lib/payments/client';
import { CATEGORIES, PRESETS, categoryLabel, naira, validateGift, type CategoryId, type GiftInput } from '@/lib/payments/shared';
import { SITE } from '@/lib/site';

export default function GiveForm({ enabled, testMode, initialCategory }: { enabled: boolean; testMode: boolean; initialCategory: CategoryId }) {
  const [category, setCategory] = useState<CategoryId>(initialCategory);
  const [preset, setPreset] = useState<number | null>(null);
  const [custom, setCustom] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [donor, setDonor] = useState({ name: '', email: '', phone: '', note: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const amount = preset ?? (custom ? Number(custom) : 0);
  const gift: GiftInput = { category, amount, anonymous, ...donor, email: donor.email.trim() };

  // Coming back from Paystack with the browser's back button restores this page as it was.
  useEffect(() => {
    const reset = () => setBusy(false);
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  function toReview(e: FormEvent) {
    e.preventDefault();
    const found = validateGift(gift);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setReview(true);
  }

  async function pay() {
    setBusy(true);
    setFailure('');
    try {
      const { authorizationUrl } = await initializeGift(gift);
      window.location.assign(authorizationUrl);
    } catch (e) {
      setFailure(e instanceof Error ? e.message : 'Checkout could not be started.');
      setBusy(false);
    }
  }

  const error = (k: string) => errors[k] && <p id={`${k}-error`} className="text-sm font-bold text-crimson">{errors[k]}</p>;
  const a11y = (k: string) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-error` : undefined });
  const field = (k: 'name' | 'email' | 'phone' | 'note', label: string, type: string, autoComplete: string) => (
    <div className="field">
      <label htmlFor={`give-${k}`}>{label}</label>
      <input id={`give-${k}`} name={k} type={type} autoComplete={autoComplete} value={donor[k]} onChange={(e) => setDonor((d) => ({ ...d, [k]: e.target.value }))} className="input" {...a11y(k)} />
      {error(k)}
    </div>
  );

  const summary: [string, string][] = [
    ['Towards', categoryLabel(category)],
    ['Frequency', 'One time'],
    ['From', anonymous ? 'Anonymous' : donor.name],
    ['Email', donor.email],
  ];

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait" initial={false}>
        {review ? (
          <motion.section key="review" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} className="panel mx-auto max-w-xl scroll-mt-32 overflow-hidden shadow-xl" onAnimationComplete={() => { heading.current?.closest('section')?.scrollIntoView({ block: 'start' }); heading.current?.focus({ preventScroll: true }); }}>
            <div className="on-dark bg-night p-6 text-center text-white sm:p-8">
              <h2 ref={heading} tabIndex={-1} className="text-2xl outline-none">Check your gift</h2>
              <p className="mt-3 font-display text-6xl text-gold">{naira(amount)}</p>
            </div>
            <div className="p-6 sm:p-8">
              <dl className="rows">
                {summary.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-muted">{k}</dt><dd className="break-all text-right font-bold">{v}</dd></div>
                ))}
              </dl>
              {failure && <p role="alert" className="mt-4 font-bold text-crimson">{failure}</p>}
              {enabled ? (
                <p className="mt-5 text-sm text-muted">You will complete payment on Paystack&apos;s secure page, which shows the payment methods available. Paystack may add its charges there. This website never sees your card details.</p>
              ) : (
                <div className="mt-5"><Notice title="Online payment is not switched on yet">Nothing will be charged. To give now, call {SITE.phone} or write to {SITE.email}.</Notice></div>
              )}
              {enabled && testMode && <p className="mt-3 text-sm font-bold text-crimson">Test mode: no real money will move.</p>}
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                <button type="button" onClick={() => setReview(false)} disabled={busy} className="btn btn-line">Change details</button>
                <button type="button" onClick={pay} disabled={!enabled || busy} className="btn btn-crimson flex-1">{busy ? 'Opening Paystack…' : 'Continue to payment'}</button>
              </div>
            </div>
          </motion.section>
        ) : (
          <motion.form key="form" ref={form} onSubmit={toReview} noValidate initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="grid gap-10 lg:grid-cols-[1fr_20rem] lg:items-start">
            <div className="space-y-12">
              <fieldset>
                <legend className="mb-4 font-display text-3xl">What are you giving towards?</legend>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                  {CATEGORIES.map((c) => (
                    <label key={c.id} className="choice">
                      <input type="radio" name="category" value={c.id} checked={category === c.id} onChange={() => setCategory(c.id)} className="sr-only" />
                      <span className="font-bold leading-snug">{c.label}</span>
                      <span className="mt-1 text-sm leading-snug text-muted">{c.note}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="mb-4 font-display text-3xl">How much?</legend>
                <div className="grid grid-cols-3 gap-3">
                  {PRESETS.map((p) => (
                    <button key={p} type="button" aria-pressed={preset === p} onClick={() => { setPreset(p); setCustom(''); setErrors(({ amount: _, ...rest }) => rest); }} className="choice !items-center text-lg font-bold">{naira(p)}</button>
                  ))}
                </div>
                <div className="field mt-4">
                  <label htmlFor="give-amount">Or enter another amount</label>
                  <div className="relative">
                    <span aria-hidden="true" className="absolute left-4 top-1/2 -translate-y-1/2 font-display text-2xl text-muted">₦</span>
                    <input id="give-amount" name="amount" inputMode="numeric" autoComplete="off" value={custom ? Number(custom).toLocaleString('en-NG') : ''} onChange={(e) => { setCustom(e.target.value.replace(/\D/g, '').slice(0, 8)); setPreset(null); }} className="input !pl-10 !text-2xl font-display" {...a11y('amount')} />
                  </div>
                  {error('amount')}
                </div>
              </fieldset>

              <fieldset className="space-y-4">
                <legend className="mb-4 font-display text-3xl">Your details</legend>
                <label className="flex cursor-pointer items-start gap-3 rounded bg-paper p-4">
                  <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} className="mt-1 h-5 w-5 accent-crimson" />
                  <span><strong>Give anonymously</strong><span className="block text-sm text-muted">The Diocese will not be given your name or phone number. Paystack still needs an email for your receipt.</span></span>
                </label>
                {!anonymous && field('name', 'Full name', 'text', 'name')}
                {field('email', 'Email address', 'email', 'email')}
                {!anonymous && field('phone', 'Phone number (optional)', 'tel', 'tel')}
                {field('note', 'Note or prayer of thanks (optional)', 'text', 'off')}
              </fieldset>
            </div>

            <aside className="on-dark sticky bottom-0 z-10 -mx-5 bg-night p-5 text-white shadow-[0_-10px_30px_-15px_rgba(0,0,0,.5)] sm:mx-0 sm:rounded-md lg:bottom-auto lg:top-28 lg:p-7 lg:shadow-none">
              <div aria-live="polite" className="flex items-baseline justify-between gap-4 lg:block">
                <p className="text-sm text-white/70">{categoryLabel(category)}, one-time gift</p>
                <p className="font-display text-3xl text-gold lg:mt-2 lg:text-5xl">{amount ? <span key={amount} className="pop inline-block">{naira(amount)}</span> : <span className="text-xl text-white/70 lg:text-3xl">Choose an amount</span>}</p>
              </div>
              <button type="submit" className="btn btn-gold mt-3 w-full lg:mt-6">Review gift</button>
              <p className="mt-4 hidden text-sm text-white/60 lg:block">One-time only. Nothing is charged again unless you give again.</p>
            </aside>
          </motion.form>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
