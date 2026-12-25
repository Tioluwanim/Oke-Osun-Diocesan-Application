# Implementation status (25 Dec 2026)

## Completed
- Design system from the crest (`app/globals.css`), self-hosted Newsreader and Mulish.
- Public routes moved to `app/(site)` (URLs unchanged) and all redesigned.
- Third pass: standard navbar with dropdowns, search (Ctrl+K), mobile slide-in menu, top contact bar, section tabs, taller hero.
- Second pass: five-tile photo mosaic with viewer, scroll depth, pointer lamp, scroll-lit quote, quick-action bar, event and archdeaconry search.
- GSAP hero and image reveals, Motion navigation/gallery/approvals, Lenis on pointer devices; reduced motion respected.
- Admin demo at `/admin`: Media Library, Website Appearance, Approval Center, content drafts, administrators, two roles.
- Checked: `tsc`, `lint`, `build`; 18 routes at 1440px and 375px with no console errors or horizontal scroll;
  upload, approval and image replacement flow.

## Not done (needs a backend)
- Authentication and server-side role checks. The admin is a browser-only demo (localStorage).
- Shared media storage. Approved images show only in the browser that approved them.
- Form delivery (forms open the visitor's email app), registration storage, Paystack, document downloads.
- Publishing news, events, sermons and programmes from the admin (edit `data/` for now).

## Confirm with the diocese before launch
- `data/clergy.ts`, `data/news.ts`, `data/sermons.ts`: entries look like sample content.
- Institution names; service times; phone and email.
- Archdeaconry count: the data lists 11; the old homepage said 12.
- Removed until verified: totals for churches, clergy and members; bank account 1234567890; social links (they were `#`).
- 2027 calendar, and higher-resolution photos (the current ones are too small for full-width use).

## Next task
Add the FastAPI auth and media endpoints, then replace the functions in `lib/cms/store.ts` with API calls,
enforcing the Bishop-only approval rule on the server.
