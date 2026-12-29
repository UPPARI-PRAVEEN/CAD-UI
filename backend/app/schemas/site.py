from typing import Literal

from pydantic import BaseModel, Field


class SiteDesignRequest(BaseModel):
    project_name: str = Field(min_length=1, max_length=80)
    site_length: float = Field(gt=0, le=500)
    site_width: float = Field(gt=0, le=500)
    unit: Literal["ft", "m"]
    building_type: Literal["residential", "cottage", "townhouse"]
    floors: int = Field(ge=1, le=4)
    bedrooms: int = Field(ge=1, le=8)
    bathrooms: int = Field(ge=1, le=6)


class Room(BaseModel):
    id: str
    name: str
    kind: str
    x: float
    y: float
    width: float
    length: float


class Opening(BaseModel):
    kind: Literal["door", "window"]
    wall: Literal["north", "south", "east", "west"]
    offset: float
    width: float
    room_id: str | None = None


class FloorPlan(BaseModel):
    width: float
    length: float
    rooms: list[Room]
    openings: list[Opening]


class DesignResponse(BaseModel):
    project_name: str
    unit: Literal["ft", "m"]
    site: dict[str, float]
    building: dict[str, float | int | str]
    floor_plan: FloorPlan
