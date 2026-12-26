# SEO and Google Search Console setup

Nothing here has been verified or indexed yet. Good SEO makes the site eligible to appear; it does not
guarantee any ranking.

## 1. Production domain
Current production address: `https://oke-osun-diocesan-application-tawny.vercel.app`.

The canonical address is chosen in `lib/seo.ts`, in this order: `SITE_URL`, then Vercel's production
domain, then the address above. To use a custom domain (for example `okeosundiocese.org`, **only if the
Diocese owns it**): add it in Vercel under Project > Settings > Domains, set `SITE_URL` to it, redeploy.
Decide this before submitting to Google.

**This work is on `web-redesign`.** Vercel currently builds that branch as a preview, and previews are
blocked from crawling. Merge it into the Vercel production branch before doing the steps below.

## 2. Add the property in Search Console
1. Open https://search.google.com/search-console and add a property.
2. Choose one type:
   - **URL prefix** (works on `vercel.app`): pick the *HTML tag* method, copy only the `content` value
     into `GOOGLE_SITE_VERIFICATION`, redeploy, press Verify. The *HTML file* method also works
     (put Google's file in `public/`).
   - **Domain** (custom domain only): add the DNS TXT record Google shows.

## 3. Submit the sitemap
In **Sitemaps**, enter `sitemap.xml`. Full address:
`https://oke-osun-diocesan-application-tawny.vercel.app/sitemap.xml`
(use your custom domain if you set one). `robots.txt` is at `/robots.txt`.

## 4. Inspect and request indexing
Paste a full address into the URL inspection bar, run **Test live URL**, then **Request indexing**.
Start with `/`, `/about`, `/about/bishop`, `/archdeaconries`, `/events`, `/live`, `/contact`.
Check the **Pages** report after a few days. Test structured data at
https://search.google.com/test/rich-results.

## 5. Environment variables
| Variable | Needed | Purpose |
|---|---|---|
| `SITE_URL` | With a custom domain; also required for online giving | Canonical origin |
| `GOOGLE_SITE_VERIFICATION` | For the HTML tag method | Search Console token |

## 6. Still to do (outside the code)
- **Confirm content, then switch it on.** News, sermons and clergy are unverified samples, so their pages
  are `noindex` and out of the sitemap. Replace or confirm them in `data/`, then set the matching flag in
  `CONFIRMED` in `lib/seo.ts`.
- Confirm the address, phone, email, service times, archdeaconry details and events shown on the site.
- Add real social profile links (then add them as `sameAs` in `lib/seo.ts`).
- Claim or create the Diocese's Google Business Profile for its real Bishopscourt location.
- Ask the Church of Nigeria, parishes and diocesan institutions to link to the website.
- Publish real news and sermons regularly. No page currently lists churches in particular towns such as
  Osogbo or Ile-Ife; add such pages only with a verified parish list.

## Checking locally
`npm run build && npm start`, then open `/robots.txt`, `/sitemap.xml` and view a page's source.
