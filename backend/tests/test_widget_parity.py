"""Registry integrity and backend-to-frontend widget parity tests."""

from __future__ import annotations

import re
from pathlib import Path

import pytest

from app.core.content_loader import LocalizedText
from app.modules.widgets.registry import (
    WidgetDescriptor,
    WidgetRegistry,
    default_widget_registry,
)
from app.registry import describe_modules, validate_enabled_modules

REPO_ROOT = Path(__file__).resolve().parents[2]


def test_module_specs_and_validation() -> None:
    specs = describe_modules()
    assert [spec.key for spec in specs] == ["health", "site", "updates", "widgets"]
    assert all(spec.description for spec in specs)
    assert validate_enabled_modules(["health", "site", "updates", "widgets"]) == []
    errs = validate_enabled_modules(["health", "nonexistent_mod"])
    assert len(errs) == 1 and "nonexistent_mod" in errs[0]


def test_widget_registry_guards_duplicates() -> None:
    reg = WidgetRegistry()
    desc = WidgetDescriptor(
        id="demo-widget",
        endpoint="/api/v1/widgets/demo",
        title=LocalizedText(en="Demo", zh="演示"),
        description=LocalizedText(en="Desc", zh="说明"),
    )
    reg.register(desc)
    with pytest.raises(ValueError, match="Duplicate widget id"):
        reg.register(desc)


def test_backend_and_frontend_widget_registries_stay_in_sync() -> None:
    frontend_registry = REPO_ROOT / "frontend" / "src" / "widgets" / "registry.js"
    assert frontend_registry.is_file()
    text = frontend_registry.read_text(encoding="utf-8")
    block = re.search(r"WIDGET_REGISTRY\s*=\s*\{(.*?)\}", text, re.DOTALL)
    assert block is not None
    frontend_ids = set(re.findall(r"""["']([a-z0-9_-]+)["']\s*:""", block.group(1)))
    backend_ids = set(default_widget_registry.list_ids())
    assert backend_ids == frontend_ids
