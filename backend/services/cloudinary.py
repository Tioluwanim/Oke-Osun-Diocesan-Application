"""
Cloudinary, without its SDK: the browser uploads straight to Cloudinary using a signature
made here, so image bytes never pass through this server and the secret never leaves it.
"""
import hashlib
import os
import time

import httpx
from fastapi import HTTPException

FOLDER = "oke-osun"
FORMATS = ("jpg", "png", "webp")
MAX_BYTES = 10 * 1024 * 1024


def config() -> tuple[str, str, str] | None:
    values = tuple(os.getenv(k, "").strip() for k in ("CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"))
    return values if all(values) else None


def _require() -> tuple[str, str, str]:
    found = config()
    if not found:
        raise HTTPException(status_code=503, detail="Photo uploads are not set up yet. Add the Cloudinary settings to the content service.")
    return found


def signature(params: dict, secret: str) -> str:
    joined = "&".join(f"{k}={params[k]}" for k in sorted(params))
    return hashlib.sha1(f"{joined}{secret}".encode()).hexdigest()


def upload_ticket() -> dict:
    cloud, key, secret = _require()
    params = {"allowed_formats": ",".join(FORMATS), "folder": FOLDER, "timestamp": int(time.time())}
    return {"uploadUrl": f"https://api.cloudinary.com/v1_1/{cloud}/image/upload",
            "fields": {**params, "api_key": key, "signature": signature(params, secret)}, "maxBytes": MAX_BYTES}


async def verify(public_id: str) -> str:
    """Ask Cloudinary what was really uploaded and return its address. Oversized files are removed."""
    cloud, key, secret = _require()
    if not public_id.startswith(f"{FOLDER}/"):
        raise HTTPException(status_code=400, detail="That upload does not belong to this website")
    async with httpx.AsyncClient(timeout=15) as http:
        res = await http.get(f"https://api.cloudinary.com/v1_1/{cloud}/resources/image/upload/{public_id}", auth=(key, secret))
    if res.status_code != 200:
        raise HTTPException(status_code=400, detail="The upload could not be confirmed. Try again.")
    data = res.json()
    if data.get("format") not in FORMATS or data.get("bytes", 0) > MAX_BYTES:
        await destroy(public_id)
        raise HTTPException(status_code=400, detail="Use a JPG, PNG or WebP image under 10 MB")
    return data["secure_url"]


async def destroy(public_id: str) -> None:
    cloud, key, secret = _require()
    params = {"invalidate": "true", "public_id": public_id, "timestamp": int(time.time())}
    async with httpx.AsyncClient(timeout=15) as http:
        res = await http.post(f"https://api.cloudinary.com/v1_1/{cloud}/image/destroy",
                              data={**params, "api_key": key, "signature": signature(params, secret)})
    if res.status_code != 200 or res.json().get("result") not in ("ok", "not found"):
        raise HTTPException(status_code=502, detail="Cloudinary did not delete the file. Try again.")
