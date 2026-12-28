"""
Website content with approval. The Bishop's office (role "admin") publishes directly;
the Media Team (role "media") can only submit changes for approval.
"""
import re

from fastapi import APIRouter, Depends, HTTPException

from database import db
from middleware.auth import require_admin, require_staff
from models.cms import Review, SubmitChange, youtube_id
from services import cloudinary
from utils.audit import log_audit
from utils.helpers import format_doc, sanitize_string, utcnow, validate_object_id

router = APIRouter()

_TEXT = ("alt", "caption", "album", "title", "description", "nextTitle", "credit", "headline", "summary", "body", "category")


def _clean(payload: dict) -> dict:
    return {k: (sanitize_string(v) if k in _TEXT and v else v) for k, v in payload.items()}


async def _asset(asset_id: str) -> dict:
    asset = await db.cms_assets.find_one({"_id": validate_object_id(asset_id, "Photo ID")})
    if not asset:
        raise HTTPException(status_code=404, detail="Photo not found")
    return asset


async def _check(p: dict) -> None:
    """References must exist, and only approved uploads may go on the website."""
    if p["kind"] == "media-edit":
        await _asset(p["assetId"])
    for field in ("url", "image", "thumbnail"):
        value = p.get(field, "")
        uploaded = value.startswith(("https://storage.googleapis.com/", "https://res.cloudinary.com/"))
        if uploaded and (p["kind"] in ("slot", "news", "broadcast") or field == "thumbnail"):
            if not await db.cms_assets.find_one({"url": value, "status": "approved"}):
                raise HTTPException(status_code=400, detail="Choose an approved photo")


DETAILS = ("alt", "caption", "album", "title", "credit", "eventIds", "order", "featured", "hidden", "duration")


def _details(p: dict) -> dict:
    fields = {k: p[k] for k in DETAILS}
    fields["thumbnailUrl"] = p["thumbnail"]
    return fields


async def _source(p: dict) -> dict:
    """Where the file really lives. Addresses of uploads come from Cloudinary, not from the browser."""
    if p["mediaType"] == "video":
        video = youtube_id(p["url"])
        return {"mediaType": "video", "provider": "youtube", "providerId": video, "url": f"https://www.youtube.com/watch?v={video}"}
    if p["publicId"]:
        return {"mediaType": "image", "provider": "cloudinary", "providerId": p["publicId"], "url": await cloudinary.verify(p["publicId"])}
    return {"mediaType": "image", "provider": "gcs" if p["url"].startswith("https://storage") else "site", "providerId": "", "url": p["url"]}


def public_media(m: dict) -> dict:
    return {
        "id": str(m["_id"]), "url": m["url"], "mediaType": m.get("mediaType", "image"), "provider": m.get("provider", "gcs"),
        "providerId": m.get("providerId", ""), "thumbnailUrl": m.get("thumbnailUrl", ""), "title": m.get("title", ""),
        "alt": m["alt"], "caption": m["caption"], "album": m["album"], "credit": m.get("credit", ""),
        "eventIds": m.get("eventIds", []), "order": m.get("order", 0), "featured": m.get("featured", False),
        "duration": m.get("duration", ""), "createdAt": m.get("createdAt", ""),
    }


async def _slug(headline: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", headline.lower()).strip("-")[:80] or "news"
    slug, n = base, 2
    while await db.cms_news.find_one({"slug": slug}):
        slug, n = f"{base}-{n}", n + 1
    return slug


async def _publish(change: dict) -> None:
    p = change["payload"]
    kind = p["kind"]
    if kind == "media":
        await db.cms_assets.update_one({"_id": validate_object_id(change["assetId"])}, {"$set": {"status": "approved"}})
    elif kind == "media-edit":
        fields = _details(p)
        old = await _asset(p["assetId"]) if p["publicId"] else None
        if old:
            fields.update(providerId=p["publicId"], provider="cloudinary", url=p["url"])
            # Anything showing the old photograph moves to the replacement.
            for collection, key in ((db.cms_slots, "url"), (db.cms_news, "image"), (db.events, "image"), (db.live_stream, "thumbnail")):
                await collection.update_many({key: old["url"]}, {"$set": {key: p["url"]}})
            async for event in db.events.find({"participants.photo": old["url"]}):
                people = [{**x, "photo": p["url"]} if x.get("photo") == old["url"] else x for x in event["participants"]]
                await db.events.update_one({"_id": event["_id"]}, {"$set": {"participants": people}})
        await db.cms_assets.update_one({"_id": validate_object_id(p["assetId"])}, {"$set": fields})
        if old and old.get("provider") == "cloudinary" and old.get("providerId") != p["publicId"]:
            try:
                await cloudinary.destroy(old["providerId"])
            except HTTPException:
                pass  # the replacement is live; an unused file left behind does no harm
    elif kind == "slot":
        await db.cms_slots.update_one(
            {"slot": p["slot"]}, {"$set": {"url": p["url"], "alt": p["alt"], "updatedAt": utcnow()}}, upsert=True
        )
    elif kind == "broadcast":
        date, _, time = p["startsAt"].partition("T")
        # The same document the mobile app reads from GET /live.
        fields = {k: p[k] for k in ("status", "title", "description", "startsAt", "thumbnail", "nextTitle", "nextStartsAt")}
        fields.update(youtubeUrl=p["url"], isLive=p["status"] == "live", scheduledDate=date or None,
                      scheduledTime=time or None, updatedAt=utcnow(), updatedBy=change["submittedByEmail"])
        await db.live_stream.update_one({}, {"$set": fields}, upsert=True)
    elif kind == "news":
        await db.cms_news.insert_one({
            "slug": await _slug(p["headline"]), "headline": p["headline"], "summary": p["summary"], "body": p["body"],
            "category": p["category"], "image": p["image"], "author": "Diocesan Communications", "date": utcnow()[:10],
        })


@router.get("/public")
async def public_content():
    """Only approved content. No names, emails or pending changes."""
    slots = await db.cms_slots.find({}).to_list(length=100)
    media = await db.cms_assets.find({"status": "approved", "hidden": {"$ne": True}}).sort("createdAt", -1).to_list(length=1000)
    news = await db.cms_news.find({}).sort("date", -1).to_list(length=200)
    live = await db.live_stream.find_one({})
    broadcast = None
    if live:
        broadcast = {k: live.get(k) or "" for k in ("title", "description", "startsAt", "thumbnail", "nextTitle", "nextStartsAt")}
        broadcast["url"] = live.get("youtubeUrl") or ""
        broadcast["status"] = live.get("status") or ("live" if live.get("isLive") else "offline")
    return {
        "slots": {s["slot"]: {"url": s["url"], "alt": s["alt"]} for s in slots},
        "media": [public_media(m) for m in sorted(media, key=lambda m: m.get("order", 0))],
        "news": [{**{k: n.get(k, "") for k in ("slug", "headline", "summary", "body", "category", "image", "author", "date")},
                  "id": str(n["_id"])} for n in news],
        "broadcast": broadcast,
    }


@router.get("/state")
async def staff_state(current_user: dict = Depends(require_staff)):
    public = await public_content()
    media = await db.cms_assets.find({}).sort("createdAt", -1).to_list(length=1000)
    changes = await db.cms_changes.find({}).sort("submittedAt", -1).to_list(length=200)
    for c in changes:
        c.pop("submittedByEmail", None)
    return {**public, "media": [format_doc(m) for m in media], "changes": [format_doc(c) for c in changes]}


@router.post("/changes")
async def submit_change(body: SubmitChange, current_user: dict = Depends(require_staff)):
    payload = _clean(body.payload.model_dump())
    await _check(payload)
    is_admin = current_user["role"] == "admin"
    change = {
        "payload": payload, "summary": sanitize_string(body.summary), "status": "approved" if is_admin else "pending",
        "submittedBy": current_user["role"], "submittedByName": current_user["fullName"],
        "submittedByEmail": current_user["email"], "submittedAt": utcnow(),
    }
    if payload["kind"] == "media":
        asset = {**_details(payload), **await _source(payload),
                 "status": "pending", "uploadedBy": current_user["role"], "createdAt": utcnow()}
        change["assetId"] = str((await db.cms_assets.insert_one(asset)).inserted_id)
        payload["url"] = asset["url"]  # so reviewers see what they are approving
    elif payload["kind"] == "media-edit" and payload["publicId"]:
        payload["url"] = await cloudinary.verify(payload["publicId"])
    if is_admin:
        await _publish(change)
    result = await db.cms_changes.insert_one(change)
    return {"id": str(result.inserted_id), "status": change["status"]}


@router.post("/changes/{change_id}/review")
async def review_change(change_id: str, body: Review, current_user: dict = Depends(require_admin)):
    oid = validate_object_id(change_id, "Change ID")
    # Claim it first so two reviewers cannot publish the same change twice.
    change = await db.cms_changes.find_one_and_update(
        {"_id": oid, "status": "pending"},
        {"$set": {"status": body.status, "reviewNote": sanitize_string(body.note or ""),
                  "reviewedBy": current_user["fullName"], "reviewedAt": utcnow()}},
    )
    if not change:
        raise HTTPException(status_code=409, detail="This change has already been reviewed")
    if body.status == "approved":
        try:
            await _publish(change)
        except Exception:
            await db.cms_changes.update_one({"_id": oid}, {"$set": {"status": "pending"}})
            raise
    elif change["payload"]["kind"] == "media":
        await db.cms_assets.update_one({"_id": validate_object_id(change["assetId"])}, {"$set": {"status": "rejected"}})
    await log_audit(admin_email=current_user["email"], admin_name=current_user["fullName"],
                    action=f"CMS_{body.status.upper()}", target_id=change_id, target_email="", details=change["summary"])
    return {"status": body.status}


@router.delete("/news/{news_id}")
async def unpublish_news(news_id: str, current_user: dict = Depends(require_admin)):
    result = await db.cms_news.delete_one({"_id": validate_object_id(news_id, "News ID")})
    if not result.deleted_count:
        raise HTTPException(status_code=404, detail="Story not found")
    return {"message": "Story removed"}
