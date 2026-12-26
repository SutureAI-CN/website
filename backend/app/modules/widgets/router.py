from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Query, Request
from pydantic import BaseModel

from app.modules.widgets.demo_report import (
    ReportPreviewResponse,
    build_report_preview,
)
from app.modules.widgets.registry import (
    WIDGET_CATALOG,
    WidgetDescriptor,
    WidgetPlacement,
    default_widget_registry,
)

router = APIRouter(prefix="/widgets", tags=["widgets"])


class WidgetListResponse(BaseModel):
    items: list[WidgetDescriptor]


class StatusPingResponse(BaseModel):
    widget: str
    status: str
    timestamp: str
    version: str
    enabled_modules: list[str]


@router.get("", response_model=WidgetListResponse)
def list_widgets(
    placement: WidgetPlacement | None = Query(default=None),
) -> WidgetListResponse:
    return WidgetListResponse(
        items=default_widget_registry.list_descriptors(
            placement=placement,
            enabled_only=True,
        )
    )


@router.get("/report-preview", response_model=ReportPreviewResponse)
def report_preview() -> ReportPreviewResponse:
    return build_report_preview()


@router.get("/status-ping", response_model=StatusPingResponse)
def status_ping(request: Request) -> StatusPingResponse:
    settings = request.app.state.settings
    enabled_modules = request.app.state.enabled_modules
    return StatusPingResponse(
        widget="status-ping",
        status="ok",
        timestamp=datetime.now(timezone.utc).isoformat(),
        version=settings.app_version,
        enabled_modules=list(enabled_modules),
    )


__all__ = [
    "WIDGET_CATALOG",
    "WidgetDescriptor",
    "WidgetListResponse",
    "WidgetPlacement",
    "router",
]
