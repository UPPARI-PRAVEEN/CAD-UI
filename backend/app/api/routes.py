from fastapi import APIRouter, HTTPException

from backend.app.schemas.site import DesignResponse, SiteDesignRequest
from backend.app.services.design_generator import (
    DesignConfigurationError,
    DesignProviderError,
    generate_design,
)

router = APIRouter()


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/design/generate", response_model=DesignResponse)
def create_design(payload: SiteDesignRequest) -> DesignResponse:
    try:
        return generate_design(payload)
    except DesignConfigurationError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except DesignProviderError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
