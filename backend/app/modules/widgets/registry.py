"""Declarative registry for SutureAI website interactive widgets."""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel

from app.core.content_loader import LocalizedText

WidgetPlacement = Literal["showcase", "diagnostics"]


class WidgetDescriptor(BaseModel):
    id: str
    endpoint: str
    placement: WidgetPlacement = "showcase"
    title: LocalizedText
    description: LocalizedText
    enabled: bool = True


class WidgetRegistry:
    """Ordered registry managing website widget descriptors with duplicate-ID protection."""

    def __init__(self) -> None:
        self._widgets: dict[str, WidgetDescriptor] = {}
        self._order: list[str] = []

    @staticmethod
    def _normalize(widget_id: str) -> str:
        return widget_id.strip().lower()

    def register(self, descriptor: WidgetDescriptor) -> WidgetDescriptor:
        normalized = self._normalize(descriptor.id)
        if not normalized:
            raise ValueError("Widget id must not be empty.")
        if normalized in self._widgets:
            raise ValueError(f"Duplicate widget id: {normalized!r}.")
        self._widgets[normalized] = descriptor
        self._order.append(normalized)
        return descriptor

    def list_ids(self) -> list[str]:
        return sorted(self._widgets)

    def list_descriptors(
        self,
        *,
        placement: WidgetPlacement | None = None,
        enabled_only: bool = True,
    ) -> list[WidgetDescriptor]:
        items = [self._widgets[key] for key in self._order]
        return [
            widget
            for widget in items
            if (not enabled_only or widget.enabled)
            and (placement is None or widget.placement == placement)
        ]


def build_default_widget_registry() -> WidgetRegistry:
    registry = WidgetRegistry()
    registry.register(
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
        )
    )
    registry.register(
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
        )
    )
    return registry


default_widget_registry = build_default_widget_registry()
WIDGET_CATALOG: list[WidgetDescriptor] = default_widget_registry.list_descriptors(
    enabled_only=False
)
