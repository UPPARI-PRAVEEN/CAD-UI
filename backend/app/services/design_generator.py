from backend.app.schemas.site import (
    DesignResponse,
    FloorPlan,
    Opening,
    Room,
    SiteDesignRequest,
)


def _layout_rooms(width: float, length: float, bedrooms: int, bathrooms: int) -> list[Room]:
    """Create a compact, dimensioned room layout inside the building footprint."""
    hall_width = width * 0.13
    living_width = width * 0.52
    utility_width = width - hall_width - living_width
    front_depth = length * 0.40
    back_depth = length - front_depth
    rooms = [
        Room(id="living", name="Living", kind="living", x=0, y=0, width=living_width, length=front_depth),
        Room(id="kitchen", name="Kitchen", kind="kitchen", x=living_width, y=0, width=utility_width, length=front_depth),
        Room(id="hall", name="Hall", kind="hall", x=living_width + utility_width, y=0, width=hall_width, length=length),
    ]

    bedroom_count = bedrooms
    bathroom_count = bathrooms
    private_width = width - hall_width
    cell_count = bedroom_count + bathroom_count
    cell_width = private_width / cell_count
    private_x = 0
    private_y = front_depth
    for index in range(cell_count):
        is_bedroom = index < bedroom_count
        kind = "bedroom" if is_bedroom else "bathroom"
        ordinal = index + 1 if is_bedroom else index - bedroom_count + 1
        name = f"Bedroom {ordinal}" if is_bedroom else f"Bath {ordinal}"
        rooms.append(
            Room(
                id=f"{kind}-{ordinal}",
                name=name,
                kind=kind,
                x=private_x,
                y=private_y,
                width=cell_width,
                length=back_depth,
            )
        )
        private_x += cell_width

    return rooms


def generate_design(payload: SiteDesignRequest) -> DesignResponse:
    building_width = round(payload.site_width * 0.78, 2)
    building_length = round(payload.site_length * 0.62, 2)
    rooms = _layout_rooms(
        building_width,
        building_length,
        payload.bedrooms,
        payload.bathrooms,
    )
    openings = [
        Opening(kind="door", wall="south", offset=building_width * 0.12, width=building_width * 0.12),
        Opening(kind="window", wall="south", offset=building_width * 0.43, width=building_width * 0.18),
        Opening(kind="window", wall="east", offset=building_length * 0.18, width=building_length * 0.16),
        Opening(kind="window", wall="north", offset=building_width * 0.27, width=building_width * 0.17),
        Opening(kind="window", wall="west", offset=building_length * 0.67, width=building_length * 0.16),
    ]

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
            rooms=rooms,
            openings=openings,
        ),
    )
