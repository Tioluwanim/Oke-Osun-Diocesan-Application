"""Website content changes. Each is validated before it can be queued or published."""
import re
from typing import Annotated, Literal, Optional, Union

from pydantic import BaseModel, Field, field_validator, model_validator

# Uploads live in Cloudinary (older ones in Google Cloud Storage); built-in photographs ship with the website.
_IMAGE = re.compile(r"^(https://res\.cloudinary\.com/[\w.\-/,]+|https://storage\.googleapis\.com/[\w.\-/]+|/images/[\w.\-/]+)$")
_YOUTUBE = re.compile(r"^([\w-]{11}|https://(www\.|m\.)?(youtube\.com|youtu\.be)/\S+)$")
_VIDEO_ID = re.compile(r"(?:^|youtu\.be/|[?&]v=|/(?:embed|live|shorts)/)([\w-]{11})(?:$|[?&#/])")


def youtube_id(value: str) -> str | None:
    if not _YOUTUBE.match(value or ""):
        return None
    found = _VIDEO_ID.search(value)
    return found.group(1) if found else None


_LOCAL_TIME = re.compile(r"^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})?$")


def _image(value: str) -> str:
    if value and not _IMAGE.match(value):
        raise ValueError("Image must be an uploaded file or a built-in photograph")
    return value


class MediaDetails(BaseModel):
    """What an editor may say about a photograph or a recording."""
    alt: str = Field(min_length=3, max_length=300)
    caption: str = Field(min_length=1, max_length=500)
    album: str = Field(min_length=1, max_length=60)
    title: str = Field("", max_length=200)
    credit: str = Field("", max_length=120)
    eventIds: list[Annotated[str, Field(pattern=r"^[a-z0-9-]{1,100}$")]] = Field(default_factory=list, max_length=20)
    order: int = Field(0, ge=0, le=9999)
    featured: bool = False
    hidden: bool = False
    thumbnail: str = ""
    duration: str = Field("", pattern=r"^(\d{1,2}:)?(\d{1,2}:\d{2})?$")

    @field_validator("thumbnail")
    @classmethod
    def check_thumbnail(cls, v):
        return _image(v)


class MediaChange(MediaDetails):
    kind: Literal["media"]
    mediaType: Literal["image", "video"] = "image"
    # Images: the Cloudinary public ID. Videos: a YouTube link or ID in url.
    publicId: str = Field("", pattern=r"^[\w\-/]{0,200}$")
    url: str = ""

    @model_validator(mode="after")
    def check_source(self):
        if self.mediaType == "video":
            if not youtube_id(self.url):
                raise ValueError("Enter a YouTube link or video ID")
        elif not self.publicId and not _image(self.url):
            raise ValueError("An image is required")
        return self


class MediaEditChange(MediaDetails):
    kind: Literal["media-edit"]
    assetId: str
    # Set only when the photograph itself is being replaced.
    publicId: str = Field("", pattern=r"^[\w\-/]{0,200}$")


class SlotChange(BaseModel):
    kind: Literal["slot"]
    slot: str = Field(pattern=r"^[a-z0-9.\-]{3,60}$")
    url: str
    alt: str = Field(max_length=300)

    @field_validator("url")
    @classmethod
    def check_url(cls, v):
        if not v:
            raise ValueError("An image is required")
        return _image(v)


class BroadcastChange(BaseModel):
    kind: Literal["broadcast"]
    status: Literal["offline", "upcoming", "live"]
    title: str = Field("", max_length=200)
    url: str = ""
    description: str = Field("", max_length=2000)
    startsAt: str = ""
    thumbnail: str = ""
    nextTitle: str = Field("", max_length=200)
    nextStartsAt: str = ""

    @field_validator("url")
    @classmethod
    def check_url(cls, v):
        if v and not _YOUTUBE.match(v):
            raise ValueError("Enter a YouTube link or video ID")
        return v

    @field_validator("startsAt", "nextStartsAt")
    @classmethod
    def check_time(cls, v):
        if not _LOCAL_TIME.match(v):
            raise ValueError("Use the form YYYY-MM-DDTHH:mm")
        return v

    @field_validator("thumbnail")
    @classmethod
    def check_thumbnail(cls, v):
        return _image(v)


class NewsChange(BaseModel):
    kind: Literal["news"]
    headline: str = Field(min_length=5, max_length=160)
    summary: str = Field(min_length=10, max_length=300)
    body: str = Field(min_length=20, max_length=20000)
    category: str = Field("Diocesan News", max_length=60)
    image: str = ""

    @field_validator("image")
    @classmethod
    def check_image(cls, v):
        return _image(v)


Change = Annotated[
    Union[MediaChange, MediaEditChange, SlotChange, BroadcastChange, NewsChange],
    Field(discriminator="kind"),
]


class SubmitChange(BaseModel):
    payload: Change
    summary: str = Field(min_length=3, max_length=200)


class Review(BaseModel):
    status: Literal["approved", "rejected"]
    note: Optional[str] = Field(None, max_length=500)
