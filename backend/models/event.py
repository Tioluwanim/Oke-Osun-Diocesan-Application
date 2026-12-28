from datetime import datetime
from pydantic import BaseModel, Field, validator
from typing import Optional, Literal

DATE = r"^(\d{4}-\d{2}-\d{2})?$"
# A page on the website ("/programs/x", "/images/x.png") or a full https address.
LINK = r"^$|^/[^/\\\s][^\\\s]*$|^https://[^\s]+$"


class Performer(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    type: Literal["Person", "PerformingGroup"] = "Person"


PHOTO = r"^$|^/images/[\w.\-/]+$|^https://(res\.cloudinary\.com|storage\.googleapis\.com)/[\w.\-/,]+$"


class Participant(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    role: Literal["bishop", "preacher", "artist", "other"] = "other"
    detail: str = Field("", max_length=200)
    photo: str = Field("", pattern=PHOTO)


class ProgrammeItem(BaseModel):
    date: str = Field(pattern=r"^\d{4}-\d{2}-\d{2}$")
    endDate: str = Field("", pattern=DATE)
    time: str = Field("", max_length=60)
    title: str = Field(min_length=2, max_length=300)
    venue: str = Field("", max_length=200)


class WebsiteFields(BaseModel):
    """Optional details used by the website and its search markup. The mobile app can ignore them."""
    endDate: Optional[str] = Field(None, pattern=DATE)
    endTime: Optional[str] = Field(None, max_length=20)
    eventStatus: Optional[Literal["scheduled", "postponed", "rescheduled", "cancelled", "movedOnline"]] = None
    previousStartDate: Optional[str] = Field(None, pattern=DATE)
    attendanceMode: Optional[Literal["offline", "online", "mixed"]] = None
    address: Optional[str] = Field(None, max_length=300)
    onlineUrl: Optional[str] = Field(None, pattern=LINK)
    image: Optional[str] = Field(None, pattern=PHOTO)
    theme: Optional[str] = Field(None, max_length=200)
    scripture: Optional[str] = Field(None, max_length=100)
    participants: Optional[list[Participant]] = Field(None, max_length=20)
    programme: Optional[list[ProgrammeItem]] = Field(None, max_length=60)
    featured: Optional[bool] = None
    organizer: Optional[str] = Field(None, max_length=120)
    performers: Optional[list[Performer]] = Field(None, max_length=30)
    admission: Optional[Literal["", "free", "paid"]] = None
    price: Optional[float] = Field(None, ge=0)
    registrationUrl: Optional[str] = Field(None, pattern=LINK)
    registrationOpens: Optional[str] = Field(None, pattern=DATE)
    slug: Optional[str] = Field(None, pattern=r"^[a-z0-9-]{0,100}$")
    showOnWebsite: Optional[bool] = None


class CreateEventRequest(WebsiteFields):
    title: str = Field(min_length=3)
    description: Optional[str] = None
    date: str                          # e.g. "2026-04-10"
    time: Optional[str] = None         # e.g. "10:00 AM"
    location: Optional[str] = None
    parish: Optional[str] = None
    category: Literal["Service", "Meeting", "Conference", "Outreach", "Youth", "Other"] = "Service"
    isAllParishes: bool = False

    @validator("date")
    def validate_date(cls, value: str) -> str:
        try:
            datetime.strptime(value, "%Y-%m-%d")
        except ValueError:
            raise ValueError("Date must be in YYYY-MM-DD format")
        return value

class UpdateEventRequest(WebsiteFields):
    title: Optional[str] = None
    description: Optional[str] = None
    date: Optional[str] = None
    time: Optional[str] = None
    location: Optional[str] = None
    parish: Optional[str] = None
    category: Optional[Literal["Service", "Meeting", "Conference", "Outreach", "Youth", "Other"]] = None
    isAllParishes: Optional[bool] = None

    @validator("date")
    def validate_date(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return value
        try:
            datetime.strptime(value, "%Y-%m-%d")
        except ValueError:
            raise ValueError("Date must be in YYYY-MM-DD format")
        return value
