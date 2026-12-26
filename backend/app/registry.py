from __future__ import annotations

import logging
from collections.abc import Iterable
from dataclasses import dataclass

from fastapi import APIRouter, FastAPI

from app.modules.health.router import router as health_router
from app.modules.site.router import router as site_router
from app.modules.updates.router import router as updates_router
from app.modules.widgets.router import router as widgets_router

logger = logging.getLogger(__name__)

API_PREFIX = "/api/v1"


@dataclass(frozen=True, slots=True)
class ModuleSpec:
    """Declarative metadata for a pluggable website backend module."""

    key: str
    router: APIRouter
    description: str = ""


MODULE_SPECS: dict[str, ModuleSpec] = {
    "health": ModuleSpec(
        key="health",
        router=health_router,
        description="Unauthenticated container healthcheck endpoint.",
    ),
    "site": ModuleSpec(
        key="site",
        router=site_router,
        description="Bilingual site configuration and copy loader.",
    ),
    "updates": ModuleSpec(
        key="updates",
        router=updates_router,
        description="Project release notes and markdown updates feed.",
    ),
    "widgets": ModuleSpec(
        key="widgets",
        router=widgets_router,
        description="Interactive storefront and diagnostics widget descriptors & data.",
    ),
}

MODULE_REGISTRY: dict[str, APIRouter] = {
    key: spec.router for key, spec in MODULE_SPECS.items()
}


def describe_modules() -> list[ModuleSpec]:
    """Return registered backend module specs in deterministic key order."""
    return [MODULE_SPECS[key] for key in sorted(MODULE_SPECS)]


def validate_enabled_modules(enabled_modules: Iterable[str]) -> list[str]:
    """Return warning/error messages for any unknown module keys in configuration."""
    unknown: list[str] = []
    seen: set[str] = set()
    for name in enabled_modules:
        key = name.strip().lower()
        if not key or key in seen:
            continue
        seen.add(key)
        if key not in MODULE_REGISTRY:
            unknown.append(f"Unknown website module '{key}'. Registered: {', '.join(sorted(MODULE_REGISTRY))}")
    return unknown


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
