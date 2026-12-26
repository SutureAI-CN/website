# `SutureAI-CN/website` — L2 Repo Manifest

> **Parent Standards**: Always read **L0** [`SutureAI-CN/.github/AGENTS.md`](https://github.com/SutureAI-CN/.github/blob/main/AGENTS.md) first; load L1 docs (`git-and-pr-workflow.md`, `architecture-and-registries.md`, `dual-env-and-docker.md`) only when relevant.
> **How to Extend**: Read [`docs/extension-playbook.md`](./docs/extension-playbook.md) before adding a backend API module, interactive widget, homepage section, or editorial content.
> **Team Focus & Human Newcomers**: Human newcomers focus on project walkthroughs, literature/product research, black-box testing/verification, and filing reproducible Issues + concise briefings per [`SutureAI-CN/.github/CONTRIBUTING.md`](https://github.com/SutureAI-CN/.github/blob/main/CONTRIBUTING.md) (no core coding required). Core code changes in this repository are executed by the Lead Maintainer + AI Agents consuming those verified Issues.

## Repo Boundaries & Runtime Contract

- **Ports & Containers**: Host `${WEBSITE_HOST_PORT:-8080}` -> `frontend` Nginx (`:80`) -> `backend` FastAPI (`:8010`).
- **Frontend ↔ Backend Boundary**: `frontend/src/` communicates with `backend/` strictly via `/api/v1/*`.
- **Content Separation**: `content/` (`site.json`, `updates/*.md`) is **runtime editorial data** mounted read-only (`./content:/app/content:ro`) — never hardcode editorial copy in React components, and note `content/**` is classified as runtime code/data (not engineering docs) by `eco_doctor.py`.
- **Registry Parity**: Every backend widget ID registered in `backend/app/modules/widgets/registry.py` MUST have a matching React component in `frontend/src/widgets/registry.js`.
- **No Local PR Template**: Intentionally inherits `SutureAI-CN/.github/PULL_REQUEST_TEMPLATE.md`.

## Verification Commands

- **Pre-PR Ecosystem Gate (WSL / Linux)**:
  ```bash
  python3 ../.github/tools/eco_doctor.py check --repo . --base-ref origin/main --markdown
  ```
- **Backend Offline Tests**:
  - Windows PowerShell: `backend\.venv\Scripts\python.exe -m pytest backend\tests`
  - WSL (using Windows venv without clobbering `.venv`):
    ```bash
    cd backend && ./.venv/Scripts/python.exe -m pytest --basetemp='F:\ws-dev\systems\ar-suture-ai\.tmp\pytest-website' < /dev/null
    ```
- **Frontend Tests & Build**:
  - Windows: `cd frontend && npm test && npm run build`
  - WSL: `cd frontend && cmd.exe /c "call npm test && call npm run build" < /dev/null`
- **Docker Config Check**: `docker compose config -q` (from WSL: `cmd.exe /c "docker compose config -q" < /dev/null`)
