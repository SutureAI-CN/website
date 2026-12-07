import React, { useState } from "react";
import { useI18n } from "../i18n/index.jsx";

export default function PageShell({ site, children }) {
  const { lang, setLang, t, pick } = useI18n();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = site?.nav || [];
  const platformUrl = site?.platformUrl || site?.links?.platformUrl || "";
  const platformLabel = pick(site?.links?.platformLabel, t("openPlatform"));
  const footerNote = pick(site?.footer?.note, "SutureAI");

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-hairline bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <a
            href="#top"
            className="flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-brand/30 rounded-lg"
            aria-label="SutureAI Home"
          >
            <img
              src="/logo.svg"
              alt="SutureAI"
              className="h-8 w-auto sm:h-9"
            />
          </a>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="text-sm font-medium text-ink-muted transition-colors hover:text-ink"
              >
                {pick(item.label, item.id)}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <div
              className="inline-flex rounded-xl border border-hairline bg-sheet p-0.5 text-xs font-medium"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-lg px-2.5 py-1 transition-colors ${
                  lang === "en"
                    ? "bg-brand text-white"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("zh")}
                className={`rounded-lg px-2.5 py-1 transition-colors ${
                  lang === "zh"
                    ? "bg-brand text-white"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                中文
              </button>
            </div>

            {platformUrl && (
              <a
                href={platformUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary hidden sm:inline-flex"
              >
                <span>{platformLabel}</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-hairline bg-sheet text-ink md:hidden"
              aria-label={t("menuOpen")}
              aria-expanded={mobileMenuOpen}
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                {mobileMenuOpen ? (
                  <path d="M5 5l10 10M15 5L5 15" />
                ) : (
                  <path d="M3 6h14M3 10h14M3 14h14" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-hairline bg-sheet px-4 py-3 md:hidden">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-ink hover:bg-paper"
                >
                  {pick(item.label, item.id)}
                </a>
              ))}
              {platformUrl && (
                <a
                  href={platformUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary mt-1 w-full sm:hidden"
                >
                  <span>{platformLabel}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>
        )}
      </header>

      <main id="top" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        {children}
      </main>

      <footer className="border-t border-hairline bg-sheet/70">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-2 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:px-6">
          <p>{footerNote}</p>
          <p className="font-mono text-[11px]">
            {site?.brand?.name || "SutureAI"} · {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}
