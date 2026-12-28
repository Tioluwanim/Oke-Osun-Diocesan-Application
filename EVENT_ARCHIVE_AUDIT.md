# Event archive audit

## What existed

- Events came from `data/events.ts` merged with saved records from FastAPI. A saved record with the same ID replaces a built-in one.
- The event page showed a description, a short detail list and one optional picture.
- Event JSON-LD, canonical, metadata, breadcrumbs and the sitemap were already in place.
- Jesus Carnival was listed on 15 November with no time, theme or people. 15 November is when the preceding activities began.
- There was no gallery or video per event.

## What changed

- **Model:** `theme`, `scripture`, `participants`, `programme`, `featured`.
- **Page:** poster, theme and scripture, facts, ministers by role, programme, photographs, videos, related events, sharing.
- **Events page:** happening now, upcoming, celebrations from the archive, past events.
- **Staff:** edit all of the above, preview before saving, keep a draft by leaving "Show on the public website" unticked.
- **Jesus Carnival 2026:** built in at `/events/evt-jesus-carnival-2026` (same address as before).

## To confirm with the Secretariat

1. **Scripture:** the flyer says Genesis 1:26–38, but Genesis 1 ends at verse 31. Published as printed. Genesis 1:26–28 may be meant.
2. **Preacher's diocese:** published as Lagos South West, as on the flyer. The brief said Lagos West.
3. **Programme dates:** taken from the flyer, where each date sits below its activity. The brief's list was one day earlier for most entries.
4. Whether the programme took place as printed.

## Still needed

- The poster (upload with album "Poster"), photographs, recordings and photographer names.
- Larger portraits of the guest preacher and guest artist. The ones shown (`public/images/ministers/`) are cut from the flyer and are small. Replace them by uploading to the Media Library, then choosing the photograph beside each person in Events.

## Search notes

- Schema.org has no "completed" event status. The markup keeps `EventScheduled` with past dates, which is how a held event is described. Postponed or cancelled would be untrue.
- No offers, tickets or registration are published for this event.
- Google does not guarantee rich results, and may not show them for past events.

## Limits

- A draft is hidden from the website, but the events API that the mobile app uses still returns it.
- The built-in Jesus Carnival record reaches the mobile app only after it is opened in Events and saved.
- Videos appear on event pages, not in the general photo gallery.
