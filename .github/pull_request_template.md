## Summary

- What changed and why?

## Scope

- [ ] `content/` (site metadata or Markdown updates)
- [ ] `backend/` (FastAPI modules or core loader)
- [ ] `frontend/` (layout, pages, or widgets)
- [ ] `deploy/` or Docker configuration

## Verification

- [ ] `backend`: `pytest` passes
- [ ] `frontend`: `npm run build` passes
- [ ] `docker compose config -q` passes (if deployment files changed)
