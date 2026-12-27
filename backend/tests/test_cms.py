"""Approval rules, run against an in-memory MongoDB."""
import os
import sys

import pytest

os.environ.setdefault("MONGO_URI", "mongodb://unused")
os.environ.setdefault("DATABASE_NAME", "test")
os.environ.setdefault("JWT_SECRET", "test-secret-test-secret")
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

mongomock_motor = pytest.importorskip("mongomock_motor")
import database  # noqa: E402

database.db = mongomock_motor.AsyncMongoMockClient()["test"]

from fastapi.testclient import TestClient  # noqa: E402
from main import app  # noqa: E402
from utils.helpers import utcnow  # noqa: E402
from utils.security import create_access_token  # noqa: E402

client = TestClient(app)
NEWS = {"kind": "news", "headline": "Synod dates announced", "summary": "The Synod dates have been set.",
        "body": "The Diocese has announced the dates of the next Synod.", "category": "Diocesan News", "image": ""}


def auth(role):
    email = f"{role}@example.org"
    import asyncio
    asyncio.run(database.db.users.update_one(
        {"email": email},
        {"$set": {"email": email, "fullName": role, "role": role, "status": "active", "createdAt": utcnow()}},
        upsert=True))
    return {"Authorization": f"Bearer {create_access_token(email, role)}"}


def test_media_change_waits_for_the_bishop():
    media, admin = auth("media"), auth("admin")
    sent = client.post("/cms/changes", json={"payload": NEWS, "summary": "News: Synod"}, headers=media).json()
    assert sent["status"] == "pending"
    assert client.get("/cms/public").json()["news"] == []
    url = f"/cms/changes/{sent['id']}/review"
    assert client.post(url, json={"status": "approved"}, headers=media).status_code == 403
    assert client.post(url, json={"status": "approved"}, headers=admin).status_code == 200
    assert client.post(url, json={"status": "approved"}, headers=admin).status_code == 409
    assert [n["slug"] for n in client.get("/cms/public").json()["news"]] == ["synod-dates-announced"]


def test_members_and_clergy_are_refused():
    for role in ("member", "clergy"):
        assert client.get("/cms/state", headers=auth(role)).status_code == 403
        assert client.post("/cms/changes", json={"payload": NEWS, "summary": "x y z"}, headers=auth(role)).status_code == 403


def test_outside_images_are_rejected():
    body = {"payload": {"kind": "slot", "slot": "home.bishop", "url": "https://evil.example/x.png", "alt": "x"}, "summary": "Swap"}
    assert client.post("/cms/changes", json=body, headers=auth("admin")).status_code == 422
