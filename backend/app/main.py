from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import Settings
from app.core.content_loader import ContentLoader
from app.registry import register_modules


def create_app(settings: Settings | None = None) -> FastAPI:
    """Create and configure the SutureAI website FastAPI application."""
    resolved = settings or Settings.from_env()

    application = FastAPI(
        title="SutureAI Website API",
        version=resolved.app_version,
        docs_url="/api/docs",
        openapi_url="/api/openapi.json",
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=resolved.website_cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "OPTIONS"],
        allow_headers=["*"],
    )

    application.state.settings = resolved
    application.state.content_loader = ContentLoader(resolved.website_content_dir)
    application.state.enabled_modules = register_modules(
        application, resolved.website_enabled_modules
    )

    return application


app = create_app()
