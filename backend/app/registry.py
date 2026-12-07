from __future__ import annotations

import logging
from collections.abc import Iterable

from fastapi import APIRouter, FastAPI

from app.modules.health.router import router as health_router
from app.modules.site.router import router as site_router
from app.modules.updates.router import router as updates_router
from app.modules.widgets.router import router as widgets_router

logger = logging.getLogger(__name__)

API_PREFIX = "/api/v1"

MODULE_REGISTRY: dict[str, APIRouter] = {
    "health": health_router,
    "site": site_router,
    "updates": updates_router,
    "widgets": widgets_router,
}


def register_modules(app: FastAPI, enabled_modules: Iterable[str]) -> list[str]:
    """Mount enabled backend modules under the versioned API prefix."""
    mounted: list[str] = []
    seen: set[str] = set()

    for name in enabled_modules:
        key = name.strip().lower()
        if not key or key in seen:
            continue
        router = MODULE_REGISTRY.get(key)
        if router is None:
            logger.warning("Skipping unknown website module: %s", key)
            continue
        app.include_router(router, prefix=API_PREFIX)
        mounted.append(key)
        seen.add(key)

    return mounted
