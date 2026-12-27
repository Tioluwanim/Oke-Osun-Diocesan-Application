"""
Website content with approval. The Bishop's office (role "admin") publishes directly;
the Media Team (role "media") can only submit changes for approval.
"""
import re

from fastapi import APIRouter, Depends, HTTPException

from database import db
from middleware.auth import require_admin, require_staff
from models.cms import Review, SubmitChange
from utils.audit import log_audit
from utils.helpers import format_doc, sanitize_string, utcnow, validate_object_id

router = APIRouter()

_TEXT = ("alt", "caption", "album", "title", "description", "nextTitle", "headline", "summary", "body", "category")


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
        if p["kind"] in ("slot", "news", "broadcast") and value.startswith("https://storage.googleapis.com/"):
            if not await db.cms_assets.find_one({"url": value, "status": "approved"}):
                raise HTTPException(status_code=400, detail="Choose an approved photo")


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
        await db.cms_assets.update_one(
            {"_id": validate_object_id(p["assetId"])},
            {"$set": {k: p[k] for k in ("alt", "caption", "album")}},
        )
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
    media = await db.cms_assets.find({"status": "approved"}).sort("createdAt", -1).to_list(length=200)
    news = await db.cms_news.find({}).sort("date", -1).to_list(length=200)
    live = await db.live_stream.find_one({})
    broadcast = None
    if live:
        broadcast = {k: live.get(k) or "" for k in ("title", "description", "startsAt", "thumbnail", "nextTitle", "nextStartsAt")}
        broadcast["url"] = live.get("youtubeUrl") or ""
        broadcast["status"] = live.get("status") or ("live" if live.get("isLive") else "offline")
    return {
        "slots": {s["slot"]: {"url": s["url"], "alt": s["alt"]} for s in slots},
        "media": [{k: m[k] for k in ("url", "alt", "caption", "album")} for m in media],
        "news": [{**{k: n.get(k, "") for k in ("slug", "headline", "summary", "body", "category", "image", "author", "date")},
                  "id": str(n["_id"])} for n in news],
        "broadcast": broadcast,
    }


@router.get("/state")
async def staff_state(current_user: dict = Depends(require_staff)):
    public = await public_content()
    media = await db.cms_assets.find({}).sort("createdAt", -1).to_list(length=500)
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
        asset = {**{k: payload[k] for k in ("url", "alt", "caption", "album")},
                 "status": "pending", "uploadedBy": current_user["role"], "createdAt": utcnow()}
        change["assetId"] = str((await db.cms_assets.insert_one(asset)).inserted_id)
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
