from __future__ import annotations

from fastapi import APIRouter, Request
from pydantic import BaseModel

router = APIRouter(tags=["health"])


class HealthResponse(BaseModel):
    status: str
    version: str
    enabled_modules: list[str]


@router.get("/health", response_model=HealthResponse)
def get_health(request: Request) -> HealthResponse:
    settings = request.app.state.settings
    enabled_modules = request.app.state.enabled_modules
    return HealthResponse(
        status="ok",
        version=settings.app_version,
        enabled_modules=list(enabled_modules),
    )
