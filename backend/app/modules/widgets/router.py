from __future__ import annotations

from datetime import datetime, timezone

from fastapi import APIRouter, Request
from pydantic import BaseModel

from app.core.content_loader import LocalizedText

router = APIRouter(prefix="/widgets", tags=["widgets"])


class WidgetDescriptor(BaseModel):
    id: str
    endpoint: str
    title: LocalizedText
    description: LocalizedText
    enabled: bool = True


class WidgetListResponse(BaseModel):
    items: list[WidgetDescriptor]


class StatusPingResponse(BaseModel):
    widget: str
    status: str
    timestamp: str
    version: str
    enabled_modules: list[str]


WIDGET_CATALOG: list[WidgetDescriptor] = [
    WidgetDescriptor(
        id="status-ping",
        endpoint="/api/v1/widgets/status-ping",
        title=LocalizedText(
            en="Live Service Ping",
            zh="服务状态实时探测",
        ),
        description=LocalizedText(
            en="Minimal starter widget verifying live frontend-to-backend connectivity and active modules.",
            zh="最小化交互示例组件，用于实时探测后端健康状态与已启用模块。",
        ),
        enabled=True,
    )
]


@router.get("", response_model=WidgetListResponse)
def list_widgets() -> WidgetListResponse:
    enabled = [widget for widget in WIDGET_CATALOG if widget.enabled]
    return WidgetListResponse(items=enabled)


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
