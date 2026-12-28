"""Uploads are signed on the server, confirmed with Cloudinary, and only the right role deletes."""
import os

from services import cloudinary
from test_cms import auth, client

DETAILS = {"alt": "Choir at the carnival", "caption": "The choir", "album": "Carnival", "eventIds": ["evt-jesus-carnival-2026"]}


def submit(role, **extra):
    return client.post("/cms/changes", json={"payload": {"kind": "media", **DETAILS, **extra}, "summary": "New media"}, headers=auth(role))


def test_signing_needs_credentials_and_staff(monkeypatch):
    for key in ("CLOUD_NAME", "API_KEY", "API_SECRET"):
        monkeypatch.delenv(f"CLOUDINARY_{key}", raising=False)
    assert client.post("/media/sign", headers=auth("admin")).status_code == 503
    assert client.post("/media/sign", headers=auth("member")).status_code == 403
    monkeypatch.setenv("CLOUDINARY_CLOUD_NAME", "demo")
    monkeypatch.setenv("CLOUDINARY_API_KEY", "key")
    monkeypatch.setenv("CLOUDINARY_API_SECRET", "shh")
    ticket = client.post("/media/sign", headers=auth("media"))
    assert ticket.status_code == 200 and "shh" not in ticket.text
    signed = {k: v for k, v in ticket.json()["fields"].items() if k not in ("api_key", "signature")}
    assert ticket.json()["fields"]["signature"] == cloudinary.signature(signed, "shh")


def test_upload_address_comes_from_cloudinary_and_delete_is_guarded(monkeypatch):
    removed = []

    async def verify(public_id):
        return f"https://res.cloudinary.com/demo/image/upload/v1/{public_id}.jpg"

    async def destroy(public_id):
        removed.append(public_id)

    monkeypatch.setattr(cloudinary, "verify", verify)
    monkeypatch.setattr(cloudinary, "destroy", destroy)
    assert submit("admin", publicId="oke-osun/a", url="https://evil.test/x.png").status_code == 200
    assert submit("admin", publicId="oke-osun/b").status_code == 200
    item = next(m for m in client.get("/cms/public").json()["media"] if m["providerId"] == "oke-osun/b")
    assert item["url"].startswith("https://res.cloudinary.com/demo/") and item["eventIds"] == DETAILS["eventIds"]
    assert client.delete(f"/media/{item['id']}", headers=auth("media")).status_code == 403
    assert client.delete(f"/media/{item['id']}", headers=auth("admin")).status_code == 200
    assert removed == ["oke-osun/b"]


def test_youtube_videos():
    assert submit("admin", mediaType="video", url="https://youtu.be/dQw4w9WgXcQ?t=3").status_code == 200
    video = next(m for m in client.get("/cms/public").json()["media"] if m["mediaType"] == "video")
    assert video["providerId"] == "dQw4w9WgXcQ"
    assert submit("admin", mediaType="video", url="https://vimeo.com/1").status_code == 422


def test_replacing_a_photograph(monkeypatch):
    async def verify(public_id):
        return f"https://res.cloudinary.com/demo/image/upload/v1/{public_id}.jpg"

    monkeypatch.setattr(cloudinary, "verify", verify)
    assert submit("admin", publicId="oke-osun/old").status_code == 200
    old = next(m for m in client.get("/cms/public").json()["media"] if m["providerId"] == "oke-osun/old")
    edit = {"kind": "media-edit", **DETAILS, "assetId": old["id"], "publicId": "oke-osun/new"}
    assert client.post("/cms/changes", json={"payload": edit, "summary": "Replace"}, headers=auth("admin")).status_code == 200
    ids = [m["providerId"] for m in client.get("/cms/public").json()["media"]]
    assert "oke-osun/new" in ids and "oke-osun/old" not in ids
