from fastapi import APIRouter

from backend.app.schemas.site import DesignResponse, SiteDesignRequest
from backend.app.services.design_generator import generate_design

router = APIRouter()


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/design/generate", response_model=DesignResponse)
def create_design(payload: SiteDesignRequest) -> DesignResponse:
    return generate_design(payload)
