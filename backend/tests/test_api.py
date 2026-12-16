from __future__ import annotations

import json
from pathlib import Path

from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


def _make_client(
    content_dir: Path | None = None,
    public_platform_url: str | None = None,
    enabled_modules: list[str] | None = None,
) -> TestClient:
    kwargs: dict = {}
    if content_dir is not None:
        kwargs["website_content_dir"] = content_dir
    if public_platform_url is not None:
        kwargs["public_platform_url"] = public_platform_url
    if enabled_modules is not None:
        kwargs["website_enabled_modules"] = enabled_modules
    settings = Settings(**kwargs)
    return TestClient(create_app(settings))


def test_health_endpoint() -> None:
    client = _make_client()
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["version"] == "0.1.0"
    assert payload["enabled_modules"] == ["health", "site", "updates", "widgets"]


def test_site_endpoint_returns_storefront_metadata_and_platform_override() -> None:
    client = _make_client()
    default_resp = client.get("/api/v1/site")
    assert default_resp.status_code == 200
    default_data = default_resp.json()
    assert default_data["brand"]["name"] == "SutureAI"
    assert default_data["platformUrl"] == ""
    assert default_data["links"]["platformUrl"] == ""
    assert len(default_data["nav"]) == 3
    assert len(default_data["pillars"]) == 3
    assert len(default_data["workflow"]) == 3
    assert default_data["heroSnapshot"]["score"] == 74

    override_url = "https://custom-platform.sutureai.org"
    override_client = _make_client(public_platform_url=override_url)
    override_resp = override_client.get("/api/v1/site")
    assert override_resp.status_code == 200
    override_data = override_resp.json()
    assert override_data["platformUrl"] == override_url
    assert override_data["links"]["platformUrl"] == override_url


def test_updates_list_and_detail_endpoints() -> None:
    client = _make_client()

    list_resp = client.get("/api/v1/updates")
    assert list_resp.status_code == 200
    list_data = list_resp.json()
    assert list_data["total"] >= 1
    first = list_data["items"][0]
    assert first["slug"] == "2026-12-project-kickoff"
    assert first["date"] == "2026-12-07"
    assert "milestone" in first["tags"]
    assert "body" not in first

    detail_resp = client.get("/api/v1/updates/2026-12-project-kickoff")
    assert detail_resp.status_code == 200
    detail_data = detail_resp.json()
    assert detail_data["slug"] == "2026-12-project-kickoff"
    assert "Markdown-driven updates feed" in detail_data["body"]

    missing_resp = client.get("/api/v1/updates/does-not-exist")
    assert missing_resp.status_code == 404


def test_updates_resilient_to_empty_and_sorted_newest_first(tmp_path: Path) -> None:
    empty_client = _make_client(content_dir=tmp_path)
    empty_resp = empty_client.get("/api/v1/updates")
    assert empty_resp.status_code == 200
    assert empty_resp.json() == {"items": [], "total": 0}

    updates_dir = tmp_path / "updates"
    updates_dir.mkdir()
    (updates_dir / "older.md").write_text(
        "---\nslug: older\ndate: 2026-01-10\ntags: [init]\ntitle_en: Older\ntitle_zh: 较早\nsummary_en: Old\nsummary_zh: 旧\n---\nOld body\n",
        encoding="utf-8",
    )
    (updates_dir / "newer.md").write_text(
        "---\nslug: newer\ndate: 2026-11-20\ntags: [release]\ntitle_en: Newer\ntitle_zh: 较新\nsummary_en: New\nsummary_zh: 新\n---\nNew body\n",
        encoding="utf-8",
    )
    (tmp_path / "site.json").write_text(
        json.dumps({"brand": {"name": "SutureAI"}}), encoding="utf-8"
    )

    populated_client = _make_client(content_dir=tmp_path)
    resp = populated_client.get("/api/v1/updates")
    assert resp.status_code == 200
    slugs = [item["slug"] for item in resp.json()["items"]]
    assert slugs == ["newer", "older"]


def test_widgets_list_placement_filter_and_endpoints() -> None:
    client = _make_client()

    all_resp = client.get("/api/v1/widgets")
    assert all_resp.status_code == 200
    all_ids = {widget["id"] for widget in all_resp.json()["items"]}
    assert {"report-preview", "status-ping"} <= all_ids

    showcase_resp = client.get("/api/v1/widgets", params={"placement": "showcase"})
    assert showcase_resp.status_code == 200
    showcase_ids = [widget["id"] for widget in showcase_resp.json()["items"]]
    assert showcase_ids == ["report-preview"]

    diag_resp = client.get("/api/v1/widgets", params={"placement": "diagnostics"})
    assert diag_resp.status_code == 200
    diag_ids = [widget["id"] for widget in diag_resp.json()["items"]]
    assert diag_ids == ["status-ping"]

    preview_resp = client.get("/api/v1/widgets/report-preview")
    assert preview_resp.status_code == 200
    preview = preview_resp.json()
    assert preview["widget"] == "report-preview"
    assert preview["overallScore"] == 74
    assert len(preview["dimensions"]) == 5
    assert len(preview["events"]) >= 4
    times = [ev["timeSeconds"] for ev in preview["events"]]
    assert times == sorted(times)
    assert preview["taskName"]["en"] and preview["taskName"]["zh"]

    ping_resp = client.get("/api/v1/widgets/status-ping")
    assert ping_resp.status_code == 200
    ping_data = ping_resp.json()
    assert ping_data["widget"] == "status-ping"
    assert ping_data["status"] == "ok"
    assert ping_data["timestamp"]
    assert "widgets" in ping_data["enabled_modules"]


def test_module_registry_respects_enabled_modules() -> None:
    client = _make_client(enabled_modules=["health", "site"])
    assert client.get("/api/v1/health").json()["enabled_modules"] == ["health", "site"]
    assert client.get("/api/v1/site").status_code == 200
    assert client.get("/api/v1/updates").status_code == 404
    assert client.get("/api/v1/widgets").status_code == 404
