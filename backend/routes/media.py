"""Signed uploads and safe removal for the media library. Records are created through /cms/changes."""
import re

from fastapi import APIRouter, Depends, HTTPException

from database import db
from middleware.auth import require_staff
from services import cloudinary
from utils.audit import log_audit
from utils.helpers import validate_object_id

router = APIRouter()


@router.get("/config")
async def media_config(current_user: dict = Depends(require_staff)):
    return {"images": cloudinary.config() is not None}


@router.post("/sign")
async def sign_upload(current_user: dict = Depends(require_staff)):
    return cloudinary.upload_ticket()


async def _used_by(asset: dict) -> str | None:
    url = asset["url"]
    if await db.cms_slots.find_one({"url": url}):
        return "a photograph on the website"
    if await db.cms_news.find_one({"image": url}):
        return "a news story"
    if await db.live_stream.find_one({"thumbnail": url}):
        return "the broadcast thumbnail"
    if await db.events.find_one({"$or": [{"image": url}, {"participants.photo": url}]}):
        return "an event"
    if await db.cms_assets.find_one({"thumbnailUrl": url, "_id": {"$ne": asset["_id"]}}):
        return "a video thumbnail"
    return None


@router.delete("/{asset_id}")
async def delete_media(asset_id: str, current_user: dict = Depends(require_staff)):
    asset = await db.cms_assets.find_one({"_id": validate_object_id(asset_id, "Media ID")})
    if not asset:
        raise HTTPException(status_code=404, detail="Not found")
    # The Media Team may withdraw what was never published; only the Bishop removes published media.
    if current_user["role"] != "admin" and (asset["status"] == "approved" or asset.get("uploadedBy") != "media"):
        raise HTTPException(status_code=403, detail="Only the Bishop's office can delete published media")
    use = await _used_by(asset)
    if use:
        raise HTTPException(status_code=409, detail=f"This is used as {use}. Replace it there first.")
    if asset.get("provider") == "cloudinary" and asset.get("providerId"):
        if not await db.cms_assets.find_one({"providerId": asset["providerId"], "_id": {"$ne": asset["_id"]}}):
            await cloudinary.destroy(asset["providerId"])
    await db.cms_assets.delete_one({"_id": asset["_id"]})
    await db.cms_changes.update_many({"assetId": re.escape(asset_id), "status": "pending"}, {"$set": {"status": "rejected"}})
    await log_audit(admin_email=current_user["email"], admin_name=current_user["fullName"], action="MEDIA_DELETE",
                    target_id=asset_id, target_email="", details=asset.get("caption", ""))
    return {"message": "Deleted"}
