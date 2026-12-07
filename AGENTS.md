# SutureAI Website — Agent Guide

Follow the organization-wide standards in [`SutureAI-CN/.github/AGENTS.md`](https://github.com/SutureAI-CN/.github/blob/main/AGENTS.md).

## Mandatory Highlights
1. **Top Chinese Approval Summary**: Every PR description and approval handoff MUST start with `## 变更摘要（中文）` written in 2–5 plain Chinese sentences explaining what changed, why, scope, and verification.
2. **Strict Docs-vs-Code Separation**: Documentation edits (`docs/**`, `README.md`, `AGENTS.md`, pure editorial changes) MUST go on their own `docs/<topic>` branch/PR — NEVER mix them with functional code or Docker/CI PRs.
3. **Decoupling Boundaries**:
   - `content/` (`site.json`, `updates/*.md`) holds editorial copy and project news — NEVER hardcode dynamic content inside React components.
   - `frontend/` communicates with `backend/` strictly via `/api/v1/*`.
   - New backend capabilities belong in `backend/app/modules/<name>/` and register via `backend/app/registry.py`.
   - New interactive widgets belong in `frontend/src/widgets/` and register via `frontend/src/widgets/registry.js`.
4. **Docker-First**:
   - Default ports: host `${WEBSITE_HOST_PORT:-8080}` -> `frontend` (`:80`) -> `backend` (`:8010`).
   - `./content` is mounted read-only into the backend container (`./content:/app/content:ro`).
   - Never commit real domains, server IPs, `.env`, or credentials.

## Verification Commands
- Frontend build: `cd frontend && npm ci && npm run build`
- Backend tests: `cd backend && pytest`
- Docker validation: `docker compose config -q && docker compose build`
