from __future__ import annotations

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from app.core.content_loader import UpdateDetail, UpdateSummary

router = APIRouter(prefix="/updates", tags=["updates"])


class UpdateListResponse(BaseModel):
    items: list[UpdateSummary]
    total: int


@router.get("", response_model=UpdateListResponse)
def list_updates(request: Request) -> UpdateListResponse:
    loader = request.app.state.content_loader
    items = loader.list_updates()
    return UpdateListResponse(items=items, total=len(items))


@router.get("/{slug}", response_model=UpdateDetail)
def get_update(slug: str, request: Request) -> UpdateDetail:
    loader = request.app.state.content_loader
    item = loader.get_update(slug)
    if item is None:
        raise HTTPException(status_code=404, detail=f"Update '{slug}' not found")
    return item
