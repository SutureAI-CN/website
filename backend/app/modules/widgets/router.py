from __future__ import annotations

from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, Query, Request
from pydantic import BaseModel

from app.core.content_loader import LocalizedText
from app.modules.widgets.demo_report import (
    ReportPreviewResponse,
    build_report_preview,
)

router = APIRouter(prefix="/widgets", tags=["widgets"])

WidgetPlacement = Literal["showcase", "diagnostics"]


class WidgetDescriptor(BaseModel):
    id: str
    endpoint: str
    placement: WidgetPlacement = "showcase"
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
        id="report-preview",
        endpoint="/api/v1/widgets/report-preview",
        placement="showcase",
        title=LocalizedText(
            en="Interactive Training Report Preview",
            zh="可交互训练报告体验",
        ),
        description=LocalizedText(
            en="Tap timeline moments to inspect evidence-based scoring, coaching drills, and human-in-the-loop review.",
            zh="点击时间轴上的关键节点，体验证据化评分、针对性练习建议与教师复核机制。",
        ),
        enabled=True,
    ),
    WidgetDescriptor(
        id="status-ping",
        endpoint="/api/v1/widgets/status-ping",
        placement="diagnostics",
        title=LocalizedText(
            en="Live Service Ping",
            zh="服务状态实时探测",
        ),
        description=LocalizedText(
            en="Diagnostics widget verifying live frontend-to-backend connectivity and active modules.",
            zh="诊断组件，用于实时探测后端健康状态与已启用模块。",
        ),
        enabled=True,
    ),
]


@router.get("", response_model=WidgetListResponse)
def list_widgets(
    placement: WidgetPlacement | None = Query(default=None),
) -> WidgetListResponse:
    enabled = [
        widget
        for widget in WIDGET_CATALOG
        if widget.enabled and (placement is None or widget.placement == placement)
    ]
    return WidgetListResponse(items=enabled)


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
