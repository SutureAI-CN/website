from __future__ import annotations

import json
import logging
import re
from pathlib import Path
from typing import Any

from pydantic import BaseModel, Field, ValidationError

logger = logging.getLogger(__name__)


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


_FRONTMATTER_RE = re.compile(
    r"\A---[ \t]*\r?\n(?:(.*?)\r?\n)?---[ \t]*(?:\r?\n|\Z)(.*)\Z",
    re.DOTALL,
)


def _as_str(value: Any) -> str:
    return value.strip() if isinstance(value, str) else ""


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
    cleaned = raw_text.lstrip("\ufeff")
    match = _FRONTMATTER_RE.match(cleaned)
    if not match:
        return {}, cleaned.strip()

    header_block, body = match.group(1) or "", match.group(2).strip()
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
        if not key:
            continue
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
            try:
                text = site_path.read_text(encoding="utf-8-sig").strip()
                if text:
                    parsed = json.loads(text)
                    if isinstance(parsed, dict):
                        raw = parsed
                    else:
                        logger.warning(
                            "Ignoring non-object site.json at %s (got %s)",
                            site_path,
                            type(parsed).__name__,
                        )
            except (OSError, UnicodeDecodeError, json.JSONDecodeError) as exc:
                logger.warning("Failed to parse site.json at %s: %s", site_path, exc)

        try:
            site = SiteContent.model_validate(raw)
        except ValidationError as exc:
            logger.warning("Invalid site.json schema at %s: %s", site_path, exc)
            site = SiteContent()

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
            try:
                raw_text = md_file.read_text(encoding="utf-8-sig")
            except (OSError, UnicodeDecodeError) as exc:
                logger.warning("Skipping unreadable update file %s: %s", md_file, exc)
                continue

            meta, body = parse_frontmatter(raw_text)

            raw_tags = meta.get("tags", [])
            if isinstance(raw_tags, str):
                tags = _parse_list(raw_tags)
            elif isinstance(raw_tags, list):
                tags = [str(tag).strip() for tag in raw_tags if str(tag).strip()]
            else:
                tags = []

            slug = _as_str(meta.get("slug")) or md_file.stem
            date = _as_str(meta.get("date"))
            title_en = _as_str(meta.get("title_en")) or slug
            title_zh = _as_str(meta.get("title_zh")) or title_en
            summary_en = _as_str(meta.get("summary_en"))
            summary_zh = _as_str(meta.get("summary_zh")) or summary_en

            items.append(
                UpdateDetail(
                    slug=slug,
                    date=date,
                    tags=tags,
                    title_en=title_en,
                    title_zh=title_zh,
                    summary_en=summary_en,
                    summary_zh=summary_zh,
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
