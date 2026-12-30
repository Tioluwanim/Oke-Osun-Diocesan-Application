# Implementation status (27 Dec 2026)

## Completed
- Design system from the crest (`app/globals.css`), self-hosted Newsreader and Mulish.
- Public routes moved to `app/(site)` (URLs unchanged) and all redesigned.
- Third pass: standard navbar with dropdowns, search (Ctrl+K), mobile slide-in menu, top contact bar, section tabs, taller hero.
- Second pass: five-tile photo mosaic with viewer, scroll depth, pointer lamp, scroll-lit quote, quick-action bar, event and archdeaconry search.
- GSAP hero and image reveals, Motion navigation/gallery/approvals, Lenis on pointer devices; reduced motion respected.
- Staff area at `/admin`: sign-in, invites, news, media, appearance, live stream, events and Bishop approval, through FastAPI (`BACKEND_SETUP.md`).
- Giving (`/support`): eight categories, preset or custom NGN amount, anonymous option, review step, Paystack
  redirect checkout, verified success / pending / failed screens and a printable receipt. One-time gifts only.
  Off until the server is configured.
- Live (`/live`): player with loading and error states, offline and upcoming states, share, previous broadcasts,
  recent sermons. "Live now" appears only when the YouTube API confirms it.
- Sermon pages: video and audio players, recording details, share.
- Live Stream Manager (`/admin/live`) publishes through the service, with Bishop approval.
- Giving and live checks: `tsc`, `lint`, `build`; browser run with Paystack **mocked**; no horizontal scroll
  from 320px to 1366px. Not tested: real Paystack calls, real YouTube playback or live detection.
- Earlier passes checked: `tsc`, `lint`, `build`; 18 routes at 1440px and 375px with no console errors or horizontal scroll;
  upload, approval and image replacement flow.

- SEO: per-page metadata, canonicals, robots, sitemap, structured data, social image, real 404s. Unverified
  news, sermons and clergy are kept out of search. See `SEO_SETUP.md`.

## Switching on giving and live (server environment, see `.env.example`)
- `PAYSTACK_SECRET_KEY` (server only) and `SITE_URL`. Test with an `sk_test_` key first.
- `YOUTUBE_API_KEY` and `YOUTUBE_CHANNEL_ID` for live detection and previous broadcasts;
  `YOUTUBE_LIVE_URL` or `data/live.ts` for a fixed video.

## Payment API (implemented as Next.js routes)
- `POST /api/payments/initialize`: `{category, amount (naira), anonymous, email, name?, phone?, note?}`
  returns `{authorizationUrl, reference}`.
- `GET /api/payments/verify/{reference}`: status `success`, `pending` or `failed`, with receipt fields.
- To move these to FastAPI, keep the same shapes and set `NEXT_PUBLIC_PAYMENTS_API_URL`.
  The result page verifies through `lib/payments/server.ts`, so point that at FastAPI too.

## Not done (needs a backend)
- Paystack webhook with signature check, a donation database, reconciliation and emailed receipts.
  Until then the Paystack dashboard is the only record of gifts.
- Rate limiting on the payment routes.
- Sermon editing and event registrations in the staff area.
- Sermon and programme publishing from the staff area.
- Shared media storage, form delivery, registration storage, document downloads.
- Sermon recordings: none are uploaded yet.

## Confirm with the diocese before launch
- Clergy, sermons and built-in news: sample entries removed; add only confirmed records.
- Online programme registration: switched off (nothing was saved). Needs backend storage.
- Cathedral (About page): history, service times and the Dean's full name still to be supplied.
- Institution names; service times; phone and email.
- Archdeaconry count: the data lists 11; the old homepage said 12.
- Removed until verified: totals for churches, clergy and members; bank account 1234567890; social links (they were `#`).
- 2027 calendar, and higher-resolution photos (the current ones are too small for full-width use).

## Next task
Deploy the service, then add the Paystack webhook and donation records.
