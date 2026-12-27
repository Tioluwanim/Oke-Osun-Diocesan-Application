# Diocese of Oke-Osun website

Next.js 14 (App Router), TypeScript, Tailwind CSS 4, GSAP, Motion and Lenis.

```bash
npm install
npm run dev
```

| Path | Contents |
|---|---|
| `app/(site)` | Public pages |
| `app/admin` | Staff area (needs the service in `backend/`, see `BACKEND_SETUP.md`) |
| `components` | Shared layout, UI, media, form and admin components |
| `lib/cms` | Replaceable image slots (`slots.ts`) and the content desk client (`store.ts`) |
| `lib/api.ts`, `data/` | Content, currently from local files |

To make another photo replaceable, add a slot in `lib/cms/slots.ts` and render `<SiteImage slot="…" />`.

See `IMPLEMENTATION_STATUS.md` for what is not yet connected.
