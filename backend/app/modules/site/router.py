from __future__ import annotations

from fastapi import APIRouter, Request

from app.core.content_loader import SiteContent

router = APIRouter(tags=["site"])


@router.get("/site", response_model=SiteContent)
def get_site(request: Request) -> SiteContent:
    settings = request.app.state.settings
    loader = request.app.state.content_loader
    return loader.load_site(platform_url_override=settings.public_platform_url)
