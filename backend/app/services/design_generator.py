import json
import logging
import os

from openai import OpenAI, OpenAIError
from pydantic import ValidationError

from backend.app.schemas.site import (
    DesignResponse,
    FloorPlan,
    GeneratedLayout,
    SiteDesignRequest,
)

logger = logging.getLogger(__name__)

DEFAULT_MODEL = "openai/gpt-oss-120b"
DEFAULT_GROQ_BASE_URL = "https://api.groq.com/openai/v1"


class DesignConfigurationError(Exception):
    """Raised when required LLM settings are missing or unsupported."""


class DesignProviderError(Exception):
    """Raised when the model fails or returns unusable geometry."""


def _validate_layout(
    layout: GeneratedLayout,
    width: float,
    length: float,
    bedrooms: int,
    bathrooms: int,
) -> None:
    kinds = [room.kind for room in layout.rooms]
    if kinds.count("bedroom") != bedrooms or kinds.count("bathroom") != bathrooms:
        raise ValueError("Room counts do not match the requested design.")
    if any(kinds.count(kind) != 1 for kind in ("living", "kitchen", "hall")):
        raise ValueError("The plan must contain one living room, kitchen, and hall.")
    if len({room.id for room in layout.rooms}) != len(layout.rooms):
        raise ValueError("Room identifiers must be unique.")

    tolerance = max(width, length) * 1e-6
    for room in layout.rooms:
        if room.x + room.width > width + tolerance or room.y + room.length > length + tolerance:
            raise ValueError("A room lies outside the building footprint.")

    for index, room in enumerate(layout.rooms):
        for other in layout.rooms[index + 1 :]:
            overlap_width = min(room.x + room.width, other.x + other.width) - max(room.x, other.x)
            overlap_length = min(room.y + room.length, other.y + other.length) - max(room.y, other.y)
            if overlap_width > tolerance and overlap_length > tolerance:
                raise ValueError("Rooms must not overlap.")

    covered_area = sum(room.width * room.length for room in layout.rooms)
    footprint_area = width * length
    if abs(covered_area - footprint_area) > footprint_area * 0.005:
        raise ValueError("Room rectangles must cover the building footprint.")

    room_ids = {room.id for room in layout.rooms}
    for opening in layout.openings:
        wall_length = width if opening.wall in ("north", "south") else length
        if opening.offset + opening.width > wall_length + tolerance:
            raise ValueError("An opening lies outside its building wall.")
        if opening.room_id is not None and opening.room_id not in room_ids:
            raise ValueError("An opening refers to a room that does not exist.")

    for kind in ("door", "window"):
        if not any(opening.kind == kind for opening in layout.openings):
            raise ValueError(f"The plan must include at least one {kind}.")

    openings_by_wall: dict[str, list[tuple[float, float]]] = {}
    for opening in layout.openings:
        openings_by_wall.setdefault(opening.wall, []).append(
            (opening.offset, opening.offset + opening.width)
        )
    for intervals in openings_by_wall.values():
        intervals.sort()
        for previous, current in zip(intervals, intervals[1:]):
            if current[0] < previous[1] - tolerance:
                raise ValueError("Openings on the same wall must not overlap.")


def _generate_layout(
    payload: SiteDesignRequest,
    width: float,
    length: float,
) -> GeneratedLayout:
    provider = os.getenv("LLM_PROVIDER", "groq").strip().lower()
    if provider != "groq":
        raise DesignConfigurationError("Only the Groq LLM provider is currently supported.")

    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key:
        raise DesignConfigurationError("GROQ_API_KEY is not configured.")

    model = os.getenv("MODEL", DEFAULT_MODEL).strip()
    base_url = os.getenv("GROQ_BASE_URL", DEFAULT_GROQ_BASE_URL).strip()
    if not model or not base_url:
        raise DesignConfigurationError("The Groq model or base URL is not configured.")

    prompt = {
        "project_name": payload.project_name,
        "building_type": payload.building_type,
        "unit": payload.unit,
        "floors": payload.floors,
        "bedrooms": payload.bedrooms,
        "bathrooms": payload.bathrooms,
        "building_width": width,
        "building_length": length,
        "coordinate_system": (
            "Rooms are axis-aligned rectangles. x starts at the west side and increases east; "
            "y starts at the south side and increases north. Opening offset starts at the west "
            "end of north/south walls and the south end of east/west walls."
        ),
    }
    instructions = (
        "Generate a practical conceptual ground-floor room layout and facade openings. "
        "Return exactly one JSON object matching the supplied response schema, no markdown. "
        "Each room must have id, name, kind, x, y, width, length. Allowed kinds: living, "
        "kitchen, bedroom, bathroom, hall. Include exactly one living room, one kitchen, "
        "one hall, and exactly the requested number of bedrooms and bathrooms. Use non-overlapping "
        "rectangles that cover the full building footprint with no gaps. Every room must be "
        "inside the footprint. Each opening must have kind, wall, offset, width, and optional "
        "room_id (use null if it is not associated with a specific room). Include at least one "
        "door and one window, with all openings contained on their wall and not overlapping "
        "other openings on that wall. Use positive dimensions and the same units as the input. "
        "This is a conceptual layout, not a construction document."
    )

    try:
        client = OpenAI(
            api_key=api_key,
            base_url=base_url,
            timeout=45.0,
            max_retries=0,
        )
        completion = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": instructions},
                {"role": "user", "content": json.dumps(prompt)},
            ],
            response_format={
                "type": "json_schema",
                "json_schema": {
                    "name": "generated_site_layout",
                    "strict": True,
                    "schema": GeneratedLayout.model_json_schema(),
                },
            },
            temperature=0.2,
        )
    except OpenAIError as exc:
        logger.warning("Groq design request failed (%s).", type(exc).__name__)
        raise DesignProviderError("The design model could not generate a layout. Try again.") from exc

    if not completion.choices:
        raise DesignProviderError("The design model returned no layout. Try again.")
    content = completion.choices[0].message.content
    if not content:
        raise DesignProviderError("The design model returned an empty layout. Try again.")

    try:
        layout_data = json.loads(content)
        layout = GeneratedLayout.model_validate(layout_data)
        _validate_layout(layout, width, length, payload.bedrooms, payload.bathrooms)
    except (json.JSONDecodeError, ValidationError, ValueError) as exc:
        logger.warning("Groq returned invalid design geometry (%s).", type(exc).__name__)
        raise DesignProviderError(
            "The design model returned an invalid layout. Try generating again."
        ) from exc
    return layout


def generate_design(payload: SiteDesignRequest) -> DesignResponse:
    building_width = round(payload.site_width * 0.78, 2)
    building_length = round(payload.site_length * 0.62, 2)
    layout = _generate_layout(payload, building_width, building_length)

    return DesignResponse(
        project_name=payload.project_name,
        unit=payload.unit,
        site={"width": payload.site_width, "length": payload.site_length},
        building={
            "width": building_width,
            "length": building_length,
            "floors": payload.floors,
            "height_per_floor": 3.0 if payload.unit == "m" else 10.0,
            "type": payload.building_type,
        },
        floor_plan=FloorPlan(
            width=building_width,
            length=building_length,
            rooms=layout.rooms,
            openings=layout.openings,
        ),
    )
