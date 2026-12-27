# Switching on the staff area

The staff area and editable content need the FastAPI service in `backend/`, the same one the
mobile app uses. Without it the website shows its built-in content.

1. Deploy `backend/` from this branch to your existing host (redeploy, if it already runs for the
   mobile app; the changes only add to the API). Environment: `MONGO_URI`, `DATABASE_NAME`,
   `JWT_SECRET`, `GCS_BUCKET_NAME`, `GOOGLE_APPLICATION_CREDENTIALS`.
2. If you have no administrator account yet, from `backend/`:
   `ADMIN_EMAIL=you@example.org ADMIN_PASSWORD='…' python -m scripts.create_admin`
3. In Vercel set `FASTAPI_URL` to the service address and redeploy.
4. Sign in at `/admin`. Invite others under Administrators.

Uploaded photos must be publicly readable in the storage bucket.
Sign-ins from the website reach the service from Vercel's addresses, so its limit of five
attempts a minute is shared by all staff.
