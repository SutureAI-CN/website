from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from pydantic import BaseModel, Field


class LocalizedText(BaseModel):
    en: str = ""
    zh: str = ""


class SiteBrand(BaseModel):
    name: str = "SutureAI"
    eyebrow: LocalizedText = Field(default_factory=LocalizedText)
    tagline: LocalizedText = Field(default_factory=LocalizedText)
    heroSummary: LocalizedText = Field(default_factory=LocalizedText)
    primaryCta: LocalizedText = Field(default_factory=LocalizedText)
    secondaryCta: LocalizedText = Field(default_factory=LocalizedText)


class SiteLinks(BaseModel):
    platformUrl: str = ""
    platformLabel: LocalizedText = Field(
        default_factory=lambda: LocalizedText(en="Open Platform", zh="进入平台")
    )
    contactEmail: str = ""
    contactLabel: LocalizedText = Field(
        default_factory=lambda: LocalizedText(en="Contact", zh="联系我们")
    )


class NavItem(BaseModel):
    id: str
    href: str
    label: LocalizedText = Field(default_factory=LocalizedText)


class SectionHeader(BaseModel):
    eyebrow: LocalizedText = Field(default_factory=LocalizedText)
    title: LocalizedText = Field(default_factory=LocalizedText)
    subtitle: LocalizedText = Field(default_factory=LocalizedText)


class HeroSnapshotMetric(BaseModel):
    label: LocalizedText = Field(default_factory=LocalizedText)
    value: LocalizedText = Field(default_factory=LocalizedText)


class HeroSnapshot(BaseModel):
    kicker: LocalizedText = Field(default_factory=LocalizedText)
    title: LocalizedText = Field(default_factory=LocalizedText)
    subtitle: LocalizedText = Field(default_factory=LocalizedText)
    score: int = 74
    scoreMax: int = 100
    statusBadge: LocalizedText = Field(default_factory=LocalizedText)
    confidenceBadge: LocalizedText = Field(default_factory=LocalizedText)
    confidenceNote: LocalizedText = Field(default_factory=LocalizedText)
    evidenceCaption: LocalizedText = Field(default_factory=LocalizedText)
    pauseLabel: LocalizedText = Field(default_factory=LocalizedText)
    metrics: list[HeroSnapshotMetric] = Field(default_factory=list)


class ValuePillar(BaseModel):
    id: str
    icon: str = "evidence"
    eyebrow: LocalizedText = Field(default_factory=LocalizedText)
    title: LocalizedText = Field(default_factory=LocalizedText)
    description: LocalizedText = Field(default_factory=LocalizedText)


class WorkflowStep(BaseModel):
    id: str
    step: str
    icon: str = "capture"
    title: LocalizedText = Field(default_factory=LocalizedText)
    description: LocalizedText = Field(default_factory=LocalizedText)


class SectionPlaceholder(BaseModel):
    id: str
    status: str = "placeholder"
    title: LocalizedText = Field(default_factory=LocalizedText)
    description: LocalizedText = Field(default_factory=LocalizedText)


class SiteFooter(BaseModel):
    note: LocalizedText = Field(
        default_factory=lambda: LocalizedText(
            en="SutureAI", zh="SutureAI"
        )
    )
    subnote: LocalizedText = Field(default_factory=LocalizedText)


class SiteContent(BaseModel):
    brand: SiteBrand = Field(default_factory=SiteBrand)
    links: SiteLinks = Field(default_factory=SiteLinks)
    platformUrl: str = ""
    nav: list[NavItem] = Field(default_factory=list)
    heroSnapshot: HeroSnapshot | None = None
    pillarsHeading: SectionHeader | None = None
    pillars: list[ValuePillar] = Field(default_factory=list)
    showcaseHeading: SectionHeader | None = None
    workflowHeading: SectionHeader | None = None
    workflow: list[WorkflowStep] = Field(default_factory=list)
    sections: list[SectionPlaceholder] = Field(default_factory=list)
    footer: SiteFooter = Field(default_factory=SiteFooter)


class UpdateSummary(BaseModel):
    slug: str
    date: str
    tags: list[str] = Field(default_factory=list)
    title_en: str = ""
    title_zh: str = ""
    summary_en: str = ""
    summary_zh: str = ""


class UpdateDetail(UpdateSummary):
    body: str = ""


_FRONTMATTER_RE = re.compile(r"\A---\s*\r?\n(.*?)\r?\n---\s*(?:\r?\n)?(.*)\Z", re.DOTALL)


def _strip_quotes(value: str) -> str:
    value = value.strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
        return value[1:-1]
    return value


def _parse_list(value: str) -> list[str]:
    inner = value.strip()
    if inner.startswith("[") and inner.endswith("]"):
        inner = inner[1:-1]
    return [_strip_quotes(item) for item in inner.split(",") if _strip_quotes(item)]


def parse_frontmatter(raw_text: str) -> tuple[dict[str, Any], str]:
    """Parse lightweight YAML-like frontmatter without external dependencies."""
    match = _FRONTMATTER_RE.match(raw_text.lstrip("\ufeff"))
    if not match:
        return {}, raw_text.strip()

    header_block, body = match.group(1), match.group(2).strip()
    metadata: dict[str, Any] = {}
    current_list_key: str | None = None

    for raw_line in header_block.splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue

        if line.startswith("- ") and current_list_key:
            item = _strip_quotes(line[2:])
            if item:
                metadata.setdefault(current_list_key, []).append(item)
            continue

        current_list_key = None
        if ":" not in line:
            continue

        key, raw_val = line.split(":", 1)
        key = key.strip()
        val = raw_val.strip()

        if not val:
            metadata[key] = []
            current_list_key = key
        elif val.startswith("[") and val.endswith("]"):
            metadata[key] = _parse_list(val)
        else:
            metadata[key] = _strip_quotes(val)

    return metadata, body


class ContentLoader:
    """Reads decoupled site metadata and Markdown updates from disk."""

    def __init__(self, content_dir: Path) -> None:
        self.content_dir = Path(content_dir)

    def load_site(self, platform_url_override: str | None = None) -> SiteContent:
        site_path = self.content_dir / "site.json"
        raw: dict[str, Any] = {}
        if site_path.is_file():
            raw = json.loads(site_path.read_text(encoding="utf-8"))

        site = SiteContent.model_validate(raw)
        effective_url = (
            platform_url_override.strip()
            if platform_url_override and platform_url_override.strip()
            else site.links.platformUrl
        )
        site.links.platformUrl = effective_url
        site.platformUrl = effective_url
        return site

    def _load_all_updates(self) -> list[UpdateDetail]:
        updates_dir = self.content_dir / "updates"
        if not updates_dir.is_dir():
            return []

        items: list[UpdateDetail] = []
        for md_file in sorted(updates_dir.glob("*.md")):
            raw_text = md_file.read_text(encoding="utf-8")
            meta, body = parse_frontmatter(raw_text)

            raw_tags = meta.get("tags", [])
            if isinstance(raw_tags, str):
                tags = _parse_list(raw_tags)
            elif isinstance(raw_tags, list):
                tags = [str(tag).strip() for tag in raw_tags if str(tag).strip()]
            else:
                tags = []

            slug = str(meta.get("slug") or md_file.stem).strip()
            date = str(meta.get("date") or "").strip()

            items.append(
                UpdateDetail(
                    slug=slug,
                    date=date,
                    tags=tags,
                    title_en=str(meta.get("title_en") or slug),
                    title_zh=str(meta.get("title_zh") or meta.get("title_en") or slug),
                    summary_en=str(meta.get("summary_en") or ""),
                    summary_zh=str(
                        meta.get("summary_zh") or meta.get("summary_en") or ""
                    ),
                    body=body,
                )
            )

        items.sort(key=lambda item: (item.date, item.slug), reverse=True)
        return items

    def list_updates(self) -> list[UpdateSummary]:
        return [
            UpdateSummary.model_validate(item.model_dump(exclude={"body"}))
            for item in self._load_all_updates()
        ]

    def get_update(self, slug: str) -> UpdateDetail | None:
        for item in self._load_all_updates():
            if item.slug == slug:
                return item
        return None
