from __future__ import annotations

import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.core.content_loader import ContentLoader, parse_frontmatter
from app.main import create_app


def _make_client(
    content_dir: Path,
    public_platform_url: str | None = None,
) -> TestClient:
    kwargs: dict = {"website_content_dir": content_dir}
    if public_platform_url is not None:
        kwargs["public_platform_url"] = public_platform_url
    return TestClient(create_app(Settings(**kwargs)))


@pytest.mark.parametrize(
    "site_json_content",
    [
        "",
        "   \n\t  ",
        "{invalid-json",
        "[]",
        "null",
        '"just-a-string"',
        json.dumps({"brand": "not-an-object"}),
        json.dumps({"heroSnapshot": {"score": "not-an-int"}}),
        json.dumps({"nav": [{"id": "missing-href"}]}),
    ],
)
def test_site_loader_and_endpoint_tolerate_empty_or_malformed_site_json(
    tmp_path: Path,
    site_json_content: str,
) -> None:
    (tmp_path / "site.json").write_text(site_json_content, encoding="utf-8")

    override = "https://platform.sutureai.org"
    client = _make_client(tmp_path, public_platform_url=override)
    resp = client.get("/api/v1/site")

    assert resp.status_code == 200
    data = resp.json()
    assert data["brand"]["name"] == "SutureAI"
    assert data["platformUrl"] == override
    assert data["links"]["platformUrl"] == override
    assert data["nav"] == []


def test_site_loader_handles_utf8_bom_and_partial_fields(tmp_path: Path) -> None:
    payload = json.dumps({"brand": {"name": "SutureAI Lab"}})
    (tmp_path / "site.json").write_bytes(b"\xef\xbb\xbf" + payload.encode("utf-8"))

    site = ContentLoader(tmp_path).load_site()
    assert site.brand.name == "SutureAI Lab"
    assert site.links.platformUrl == ""
    assert site.footer.note.en == "SutureAI"


def test_parse_frontmatter_edge_cases() -> None:
    # Empty frontmatter block must strip delimiters cleanly
    meta_empty, body_empty = parse_frontmatter("---\n---\nHello world\n")
    assert meta_empty == {}
    assert body_empty == "Hello world"

    # Closing delimiter at EOF with no trailing newline
    meta_eof, body_eof = parse_frontmatter("---\nslug: only-meta\n---")
    assert meta_eof == {"slug": "only-meta"}
    assert body_eof == ""

    # Unclosed frontmatter falls back to plain body without crashing
    meta_unclosed, body_unclosed = parse_frontmatter("---\nslug: broken\nNo closing fence")
    assert meta_unclosed == {}
    assert "slug: broken" in body_unclosed

    # UTF-8 BOM, comments, empty key lines, YAML block lists, and empty scalar followed by next key
    raw = (
        "\ufeff---\n"
        "# comment line\n"
        ": ignored-empty-key\n"
        "slug: demo-post\n"
        "summary_en:\n"
        "title_en: 'Quoted Title'\n"
        "tags:\n"
        "  - alpha\n"
        "  - \"beta\"\n"
        "---\n"
        "Body line 1\n"
    )
    meta, body = parse_frontmatter(raw)
    assert "" not in meta
    assert meta["slug"] == "demo-post"
    assert meta["title_en"] == "Quoted Title"
    assert meta["tags"] == ["alpha", "beta"]
    assert body == "Body line 1"


def test_updates_loader_skips_corrupt_files_and_sanitizes_malformed_frontmatter(
    tmp_path: Path,
) -> None:
    updates_dir = tmp_path / "updates"
    updates_dir.mkdir()

    # Invalid UTF-8 file must be skipped without breaking the endpoint
    (updates_dir / "00-corrupt.md").write_bytes(b"\xff\xfe\x80\x81invalid-utf8")

    # Plain markdown without frontmatter falls back to filename stem
    (updates_dir / "01-plain.md").write_text("Plain body without frontmatter.\n", encoding="utf-8")

    # Malformed frontmatter where scalar fields received YAML list syntax
    (updates_dir / "02-list-scalars.md").write_text(
        "---\n"
        "slug:\n"
        "  - bad-list-slug\n"
        "date: 2026-12-20\n"
        "title_en:\n"
        "  - bad-list-title\n"
        "summary_en:\n"
        "tags: [one, two, ]\n"
        "---\n"
        "Recovered body.\n",
        encoding="utf-8",
    )

    # Empty frontmatter + UTF-8 BOM
    (updates_dir / "03-empty-fm.md").write_bytes(
        b"\xef\xbb\xbf---\n---\nEmpty frontmatter body.\n"
    )

    client = _make_client(tmp_path)
    resp = client.get("/api/v1/updates")
    assert resp.status_code == 200
    payload = resp.json()
    assert payload["total"] == 3

    by_slug = {item["slug"]: item for item in payload["items"]}
    assert set(by_slug.keys()) == {"01-plain", "02-list-scalars", "03-empty-fm"}

    # Scalar fields with list values must NOT stringify to "['...']"
    item_list = by_slug["02-list-scalars"]
    assert item_list["title_en"] == "02-list-scalars"
    assert item_list["title_zh"] == "02-list-scalars"
    assert item_list["summary_en"] == ""
    assert item_list["summary_zh"] == ""
    assert item_list["tags"] == ["one", "two"]

    detail = client.get("/api/v1/updates/03-empty-fm")
    assert detail.status_code == 200
    assert detail.json()["body"] == "Empty frontmatter body."
