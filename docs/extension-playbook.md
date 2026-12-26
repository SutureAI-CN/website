# `SutureAI-CN/website` — L2 Extension Playbook

> **When to load**: Only when adding a backend module, interactive widget, homepage section, or editorial update in `website`.
> Follow the **Unified Registry Standard** in `SutureAI-CN/.github/docs/agents/architecture-and-registries.md`.

---

## 1. Adding a New Backend API Module

1. Create `backend/app/modules/<name>/router.py` exposing `router = APIRouter(prefix="/<name>", tags=["<name>"])`.
2. Add a `ModuleSpec` entry to `MODULE_SPECS` in `backend/app/registry.py` with a clear `description`.
3. If enabled by default, add `<name>` to `DEFAULT_ENABLED_MODULES` in `backend/app/core/config.py` and document it in `.env.example` (`WEBSITE_ENABLED_MODULES`).
4. Add offline `TestClient` tests under `backend/tests/`.

---

## 2. Adding a New Interactive Widget (Bidirectional Registry Parity)

Every widget MUST be registered on **both** backend and frontend with the exact same ID:
1. **Backend descriptor**: Register a `WidgetDescriptor(id="<widget-id>", endpoint="/api/v1/widgets/<widget-id>", ...)` in `backend/app/modules/widgets/registry.py` (`build_default_widget_registry()`), and add its data endpoint in `backend/app/modules/widgets/router.py`.
2. **Frontend component**: Create `frontend/src/widgets/<WidgetName>.jsx` and register `"<widget-id>": <WidgetName>` in `frontend/src/widgets/registry.js` (`WIDGET_REGISTRY`).
3. **Verify Parity**: Run `pytest` (`backend/tests/test_widget_parity.py`), `npm test`, and `python3 ../.github/tools/eco_doctor.py check --repo .` — any missing ID on either side fails automatically.

---

## 3. Adding or Reordering a Homepage Section

1. Create `frontend/src/sections/<Name>Section.jsx`.
2. Register the section key, component, and `mapProps` adapter in `frontend/src/sections/registry.js` (`SECTION_REGISTRY`), and update `DEFAULT_SECTION_ORDER` (or configure `sectionOrder` in `content/site.json`).
3. Do NOT hardcode new section tags directly in `frontend/src/pages/HomePage.jsx`.

---

## 4. Publishing Editorial Content

- Update `content/site.json` for bilingual copy/links, or add dated frontmatter markdown posts in `content/updates/YYYY-MM-<slug>.md`.
- Always verify `backend/tests/test_content_loader.py` passes after editing content schemas.
