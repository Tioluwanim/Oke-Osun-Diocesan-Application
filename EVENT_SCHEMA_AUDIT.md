# Event structured data audit (27 December 2026)

## What was there
Only `app/(site)/events/[id]/page.tsx` produced Event JSON-LD. The listing, home and programme
pages produced none, so there was no duplicate schema on any page. Events came from the static
file `data/events.ts`; no editor could change them.

## Causes of the five warnings
| Missing | Cause |
|---|---|
| eventStatus | Never written by the page, and no field for it |
| endDate | No field on events (programmes had one that was not used) |
| performer | No field and no data |
| offers | No field for admission or price |
| image | Only two events have a picture, and editors could not add one |

## How each is handled now
| Property | Source | If unknown |
|---|---|---|
| eventStatus | Editor's status; "scheduled" by default. Past events are not relabelled | n/a |
| previousStartDate | Required when status is rescheduled | n/a |
| endDate / end time | Editor; for built-in events, the linked programme's end date | omitted |
| performer | Editor's speakers (Person) and choirs (PerformingGroup) | omitted |
| offers | Only when admission is set to Free (price 0) or Paid (price and link). Not for past or cancelled events | omitted |
| image | Editor picks an approved photograph | omitted |
| startDate | Date, with time and +01:00 only when a time is recorded | date only |
| location | Venue and address; a virtual location for online events | no Event markup if there is no single venue |
| organizer | Named organiser, otherwise the Diocese | Diocese |

## Current built-in data (measured on a production build)
60 event pages. 52 have Event markup: 52 eventStatus, 2 endDate, 2 image, 0 performer, 0 offers,
5 with a start time. **Search Console will keep suggesting performer, offers, image and endDate for
events until real details are entered.** These are non-critical.

No markup (venue is "All Churches" or similar): ACF Fellowship Sunday, ACF Youngster's Day,
Advent Sunday, Children's Day, Easter Picnic, Father's Day and Clergy Appreciation, Outreach and
Church Planting, Women's World Day of Prayer.

Also changed: the itinerary gave dates only, but the site showed "9:00 AM" for every itinerary
event. That default has been removed.

## Files
- `lib/events/schema.ts` (new): builds the JSON-LD
- `app/(site)/events/[id]/page.tsx`, `events/page.tsx`, `(site)/page.tsx`, `components/ui/EventRows.tsx`
- `lib/api.ts`: merges content desk events with built-in ones; `types/index.ts`; `data/events.ts`
- `app/admin/events/page.tsx`: event editor
- `backend/models/event.py`, `backend/routes/events.py`: new optional fields and checks
- `app/sitemap.ts`, `app/api/staff/*`: publishing changes refreshes pages and sitemap

The event URL in the markup is always the page's canonical URL.

## Testing
- TypeScript, lint and production build pass; 12 backend tests pass.
- Browser test against the real FastAPI app with an in-memory database: created an upcoming free
  event with performers, a cancelled event, and added an end date to a past one; checked each
  page's server HTML, the sitemap, 404s and script-injection escaping.
- **Not run:** Google Rich Results Test and validator.schema.org (no access from the build
  machine), a real MongoDB, and real image storage.

Google's Event documentation lists the countries where its event search experience appears;
Nigeria is not among them, so valid markup may not produce a rich result there.

## For the diocese administrator
1. After deployment, open Staff area, Events. Edit each upcoming event: end date and time,
   admission, ministers, picture, address.
2. Publish the 2027 calendar. All built-in events are now in the past.
3. Check these possible duplicates and untick "Show on the public website" on one of each:
   Camp Glory / Camp Glory Youth Conference; Diocesan Harvest / Harvest Thanksgiving;
   Joint Women Conference / Joint Women Organisation Conference.
4. The Synod programme's registration deadline (14 Aug 2026) is after the Synod (15 May). Confirm it.
5. Then run Search Console's "Validate fix" and test a few event URLs at
   https://search.google.com/test/rich-results and https://validator.schema.org/.
