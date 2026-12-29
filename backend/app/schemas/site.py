from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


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
    model_config = ConfigDict(extra="forbid")

    id: str = Field(min_length=1, max_length=40)
    name: str = Field(min_length=1, max_length=60)
    kind: Literal["living", "kitchen", "bedroom", "bathroom", "hall"]
    x: float = Field(ge=0)
    y: float = Field(ge=0)
    width: float = Field(gt=0)
    length: float = Field(gt=0)


class Opening(BaseModel):
    model_config = ConfigDict(extra="forbid")

    kind: Literal["door", "window"]
    wall: Literal["north", "south", "east", "west"]
    offset: float = Field(ge=0)
    width: float = Field(gt=0)
    room_id: str | None = Field(max_length=40)


class GeneratedLayout(BaseModel):
    model_config = ConfigDict(extra="forbid")

    rooms: list[Room]
    openings: list[Opening]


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
