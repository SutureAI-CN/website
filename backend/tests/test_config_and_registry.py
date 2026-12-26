from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.core.config import (
    DEFAULT_CORS_ORIGINS,
    DEFAULT_ENABLED_MODULES,
    DEFAULT_PORT,
    Settings,
)
from app.main import create_app


@pytest.mark.parametrize("bad_port", ["", "   ", "not-a-port", "0", "-80", "65536", "999999"])
def test_settings_from_env_falls_back_on_invalid_port(
    monkeypatch: pytest.MonkeyPatch,
    bad_port: str,
) -> None:
    monkeypatch.setenv("WEBSITE_PORT", bad_port)
    settings = Settings.from_env()
    assert settings.website_port == DEFAULT_PORT


def test_settings_from_env_empty_modules_fall_back_but_empty_cors_stays_restrictive(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setenv("WEBSITE_PORT", "9090")
    monkeypatch.setenv("WEBSITE_ENABLED_MODULES", "  ,  ")
    monkeypatch.setenv("WEBSITE_CORS_ORIGINS", "")
    monkeypatch.setenv("PUBLIC_PLATFORM_URL", "  https://app.sutureai.org  ")

    settings = Settings.from_env()
    assert settings.website_port == 9090
    assert settings.website_enabled_modules == list(DEFAULT_ENABLED_MODULES)
    assert settings.website_cors_origins == []
    assert settings.public_platform_url == "https://app.sutureai.org"

    # App created from blank-CSV env still serves /api/v1/health cleanly
    client = TestClient(create_app(settings))
    resp = client.get("/api/v1/health")
    assert resp.status_code == 200
    assert resp.json()["enabled_modules"] == list(DEFAULT_ENABLED_MODULES)
    assert "access-control-allow-origin" not in {
        k.lower()
        for k in client.get(
            "/api/v1/health", headers={"Origin": "http://localhost:5173"}
        ).headers
    }

    # Unset CORS variable still uses the development defaults
    monkeypatch.delenv("WEBSITE_CORS_ORIGINS")
    assert Settings.from_env().website_cors_origins == list(DEFAULT_CORS_ORIGINS)


def test_module_registry_normalizes_deduplicates_and_skips_unknown_modules() -> None:
    settings = Settings(
        website_enabled_modules=["  Health ", "SITE", "health", "", "unknown_mod", "site"]
    )
    app = create_app(settings)
    assert app.state.enabled_modules == ["health", "site"]

    client = TestClient(app)
    assert client.get("/api/v1/health").status_code == 200
    assert client.get("/api/v1/site").status_code == 200
    assert client.get("/api/v1/updates").status_code == 404
    assert client.get("/api/v1/widgets").status_code == 404
