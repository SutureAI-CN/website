from __future__ import annotations

import os
from pathlib import Path

from pydantic import BaseModel, Field

APP_VERSION = "0.1.0"
DEFAULT_ENABLED_MODULES: tuple[str, ...] = ("health", "site", "updates", "widgets")
DEFAULT_CORS_ORIGINS: tuple[str, ...] = (
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
)


def _default_content_dir() -> Path:
    repo_content = Path(__file__).resolve().parents[3] / "content"
    if repo_content.exists():
        return repo_content
    return Path("/app/content")


def _parse_csv(raw: str | None, fallback: tuple[str, ...]) -> list[str]:
    if raw is None:
        return list(fallback)
    items = [part.strip() for part in raw.split(",") if part.strip()]
    return items


class Settings(BaseModel):
    """Environment-driven application settings."""

    app_version: str = APP_VERSION
    website_port: int = 8010
    website_content_dir: Path = Field(default_factory=_default_content_dir)
    website_cors_origins: list[str] = Field(
        default_factory=lambda: list(DEFAULT_CORS_ORIGINS)
    )
    public_platform_url: str | None = None
    website_enabled_modules: list[str] = Field(
        default_factory=lambda: list(DEFAULT_ENABLED_MODULES)
    )

    @classmethod
    def from_env(cls) -> "Settings":
        port_raw = os.getenv("WEBSITE_PORT", "8010").strip()
        port = int(port_raw) if port_raw else 8010

        content_dir_raw = os.getenv("WEBSITE_CONTENT_DIR", "").strip()
        content_dir = (
            Path(content_dir_raw) if content_dir_raw else _default_content_dir()
        )

        cors_origins = _parse_csv(
            os.getenv("WEBSITE_CORS_ORIGINS"), DEFAULT_CORS_ORIGINS
        )

        platform_url_raw = os.getenv("PUBLIC_PLATFORM_URL", "").strip()
        platform_url = platform_url_raw or None

        enabled_modules = _parse_csv(
            os.getenv("WEBSITE_ENABLED_MODULES"), DEFAULT_ENABLED_MODULES
        )

        return cls(
            website_port=port,
            website_content_dir=content_dir,
            website_cors_origins=cors_origins,
            public_platform_url=platform_url,
            website_enabled_modules=enabled_modules,
        )
