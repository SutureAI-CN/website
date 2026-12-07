# SutureAI Website

A lean, decoupled, Docker-first starter repository for the **SutureAI** project homepage.

## Architecture

```text
content/                 # Decoupled bilingual metadata (site.json) & Markdown updates
backend/                 # FastAPI + Pydantic v2 API with plugin-style module registry (port 8010)
frontend/                # Vite + React 18 + Tailwind CSS 3 responsive shell & widget slots
deploy/                  # Host-level HTTPS reverse proxy templates (Nginx / Caddy)
docker-compose.yml       # Single-command deployment mounting ./content read-only
```

## Quick Start (Docker)

1. Copy `.env.example` to `.env` and adjust `PUBLIC_PLATFORM_URL` or `WEBSITE_HOST_PORT` if needed:
   ```bash
   cp .env.example .env
   ```
2. Build and start the stack:
   ```bash
   docker compose up -d --build
   ```
3. Visit `http://localhost:8080` (or the port configured in `WEBSITE_HOST_PORT`).

Because `./content` is bind-mounted into the backend container (`/app/content:ro`), editing `content/site.json` or adding files to `content/updates/` takes effect immediately without rebuilding images.

For production HTTPS on a standalone domain, adapt [deploy/Caddyfile.example](deploy/Caddyfile.example) or [deploy/nginx-host.conf.example](deploy/nginx-host.conf.example) to proxy to `127.0.0.1:8080`.

## Local Development

### Backend (port `8010`)

```bash
cd backend
python -m venv .venv
# Linux/macOS: source .venv/bin/activate
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8010
```

Run tests:

```bash
cd backend
pytest
```

### Frontend (port `5173`, proxies `/api` -> `127.0.0.1:8010`)

```bash
cd frontend
npm install
npm run dev
```

Build production bundle:

```bash
cd frontend
npm run build
```

## Extension Guide

### 1. Publish a Project Update

Add a new Markdown file under `content/updates/` (e.g., `2026-12-release-notes.md`) with frontmatter:

```markdown
---
slug: 2026-12-release-notes
date: 2026-12-15
tags: [release, demo]
title_en: Example Milestone
title_zh: 示例里程碑
summary_en: One-sentence English summary.
summary_zh: 一句话中文摘要。
---

Markdown body content goes here.
```

Updates are parsed automatically and sorted newest-first at `GET /api/v1/updates` and `GET /api/v1/updates/{slug}`.

### 2. Add a Backend Module

1. Create a folder under `backend/app/modules/<module_name>/` with a `router.py` defining an `APIRouter`.
2. Register the module in `backend/app/registry.py` (`MODULE_REGISTRY`).
3. Include `<module_name>` in `WEBSITE_ENABLED_MODULES` (or the default list in `backend/app/core/config.py`).

### 3. Add a Frontend Widget

1. Expose any needed API descriptor/endpoint under `backend/app/modules/widgets/router.py` (or a dedicated backend module).
2. Create a widget component under `frontend/src/widgets/` (see `ServiceStatusWidget.jsx`).
3. Register its `id` in `frontend/src/widgets/registry.js`. `WidgetSlot.jsx` will render it automatically whenever the backend advertises that widget `id`.
