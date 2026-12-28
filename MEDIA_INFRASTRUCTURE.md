# Media infrastructure

## Architecture

| Content | Stored in | Record |
| --- | --- | --- |
| Photographs, posters, portraits, news pictures | Cloudinary, folder `oke-osun/` | MongoDB `cms_assets` |
| Videos and recordings | YouTube | MongoDB `cms_assets` |
| Events (theme, people, programme) | MongoDB `events`, plus built-ins in `data/events.ts` | |

Nothing new is written to GitHub or to Vercel's filesystem. Photographs already in `public/images` stay where they are, and older Google Cloud Storage uploads keep working.

**Upload path:** the browser asks `POST /media/sign` (staff only), uploads straight to Cloudinary, then submits the public ID to `POST /cms/changes`. The service confirms the file with Cloudinary's Admin API (JPG, PNG or WebP, 10 MB at most) and records the address Cloudinary reports. The API secret never reaches the browser. Images are re-encoded in the browser first (2560 px at most), which also removes location data.

If Cloudinary is not configured, the media page says so and uploads try the older Google Cloud Storage route.

**Record fields:** `mediaType`, `provider`, `providerId`, `url`, `thumbnailUrl`, `title`, `alt`, `caption`, `album`, `credit`, `duration`, `order`, `eventIds[]`, `featured`, `hidden`, `status`, `uploadedBy`, `createdAt`. `eventIds` holds website event IDs, so one file can belong to several events. The same file can also be chosen for news, page photographs, event pictures and portraits.

**Permissions**

| Action | Media Team | Bishop |
| --- | --- | --- |
| Upload, edit, replace | Sent for approval | Published at once |
| Delete | Own unpublished files only | Any file not in use |
| Create or edit events | No | Yes |

Delete is refused while a file is used as a page photograph, news picture, event picture, portrait or thumbnail. Event galleries do not block deletion; the file simply leaves the gallery.

**Adding another video provider:** add its ID parser beside `youtube_id` in `backend/models/cms.py`, set `provider` in `_source` in `backend/routes/cms.py`, and give `components/events/EventGallery.tsx` its embed address. The events code does not change.

## Environment variables

Set these on the **FastAPI service**, not in Vercel:

```
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

The website needs only its existing `FASTAPI_URL`.

## Cloudinary setup

1. Create an account at cloudinary.com.
2. Copy the cloud name, API key and API secret from Settings, API Keys.
3. Add them to the FastAPI service and restart it.
4. In Staff area, Media Library, the warning should be gone. Upload one test photo, then delete it.

No upload preset is needed; uploads are signed.

## YouTube workflow

1. Upload the recording to the Diocese's channel. Set it to Public or Unlisted and allow embedding.
2. Media Library, YouTube video: paste the link, add a title and description, tick the event.
3. Optionally choose a thumbnail, length and "Feature this" (shows first).

## Publishing an event's poster and photographs

1. Poster: upload it with album **Poster** and tick the event. It becomes the event picture and sharing image.
2. Photographs: upload several at once, tick the event, add the photographer's name.
3. Order them with "Position in gallery".
4. Portraits: upload, then Events, edit, choose the photograph beside each person.

## Deployment and testing

1. Deploy `backend/` (see BACKEND_SETUP.md) with the variables above. The new `/media` routes and event fields need this version.
2. Deploy the website, confirm `FASTAPI_URL`, and promote the preview to production.
3. Sign in at `/admin` and follow the steps above.
4. Check `/events/evt-jesus-carnival-2026`, then run Google's Rich Results Test on it.

Automated checks: `cd backend && pytest tests/test_cms.py tests/test_events.py tests/test_media.py`, then `npx tsc --noEmit`, `npm run lint`, `npm run build`.

Cloudinary and YouTube were replaced by stand-ins during testing. No real upload has been made.
