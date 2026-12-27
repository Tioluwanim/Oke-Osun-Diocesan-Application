"""Website event details: validation and who may record past events."""
from test_cms import auth, client

BASE = {"title": "Harvest Thanksgiving", "date": "2020-10-18", "location": "St. John's Church, Odeomu"}


def post(role, **extra):
    return client.post("/events/", json={**BASE, **extra}, headers=auth(role))


def test_only_the_bishops_office_records_past_events():
    assert post("clergy").status_code == 422
    assert post("admin").status_code == 200


def test_incomplete_details_are_refused():
    for extra in ({"endDate": "2020-10-17"}, {"eventStatus": "rescheduled"}, {"admission": "paid"},
                  {"attendanceMode": "online"}, {"registrationUrl": "javascript:alert(1)"}, {"image": "https://x.test/a.png"}):
        assert post("admin", **extra).status_code == 422, extra


def test_past_event_can_be_marked_cancelled():
    event = post("admin").json()["event"]
    reply = client.patch(f"/events/{event['id']}", json={"eventStatus": "cancelled", "date": event["date"]}, headers=auth("admin"))
    assert reply.status_code == 200 and reply.json()["event"]["eventStatus"] == "cancelled"


def test_an_invited_person_can_activate_their_account():
    invite = client.post("/admin/users/invite", json={"fullName": "New Person", "email": "new@example.org", "role": "media"}, headers=auth("admin")).json()
    reply = client.post("/auth/complete-invite", json={"invite_token": invite["inviteToken"], "password": "Another1!pass"})
    assert reply.status_code == 200 and reply.json()["refreshToken"]
