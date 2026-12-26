import React, { useEffect, useId, useRef, useState } from "react";
import { isPublicUrl } from "../api/client.js";
import { useI18n } from "../i18n/index.jsx";

const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

export default function PageShell({ site, children }) {
  const { lang, setLang, t, pick } = useI18n();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileNavId = `${useId()}-mobile-nav`;
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  const navItems = site?.nav || [];
  const rawPlatformUrl = site?.platformUrl || site?.links?.platformUrl || "";
  const platformUrl = isPublicUrl(rawPlatformUrl) ? rawPlatformUrl : "";
  const platformLabel = pick(site?.links?.platformLabel, t("openPlatform"));
  const contactEmail = (site?.links?.contactEmail || "").trim();
  const contactLabel = pick(site?.links?.contactLabel, "Contact");
  const footerNote = pick(site?.footer?.note, "SutureAI");
  const footerSubnote = pick(site?.footer?.subnote, "");

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-hairline bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a
            href="#top"
            className="flex items-center gap-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/30"
            aria-label="SutureAI Home"
          >
            <img
              src="/logo.svg"
              alt="SutureAI"
              className="h-7 w-auto sm:h-8"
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

          <div className="flex items-center gap-2">
            <div
              className="inline-flex rounded-xl border border-hairline bg-sheet p-0.5 text-xs font-medium"
              role="group"
              aria-label="Language switcher"
            >
              <button
                type="button"
                aria-pressed={lang === "zh"}
                onClick={() => setLang("zh")}
                className={`rounded-lg px-2.5 py-1 transition-colors ${FOCUS_RING} ${
                  lang === "zh"
                    ? "bg-brand text-white"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                中文
              </button>
              <button
                type="button"
                aria-pressed={lang === "en"}
                onClick={() => setLang("en")}
                className={`rounded-lg px-2.5 py-1 transition-colors ${FOCUS_RING} ${
                  lang === "en"
                    ? "bg-brand text-white"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                EN
              </button>
            </div>

            {platformUrl && (
              <a
                href={platformUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary hidden min-h-[36px] px-3.5 py-1.5 text-xs sm:inline-flex"
              >
                <span>{platformLabel}</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}

            {navItems.length > 0 && (
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-hairline bg-sheet text-ink md:hidden ${FOCUS_RING}`}
                aria-label={t("menuOpen")}
                aria-expanded={mobileMenuOpen}
                aria-controls={mobileNavId}
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  {mobileMenuOpen ? (
                    <path d="M5 5l10 10M15 5L5 15" />
                  ) : (
                    <path d="M3 6h14M3 10h14M3 14h14" />
                  )}
                </svg>
              </button>
            )}
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            id={mobileNavId}
            className="border-t border-hairline bg-sheet px-4 py-3 md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1.5">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-paper ${FOCUS_RING}`}
                >
                  {pick(item.label, item.id)}
                </a>
              ))}
              {platformUrl && (
                <a
                  href={platformUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-primary mt-1 w-full sm:hidden"
                >
                  <span>{platformLabel}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </nav>
          </div>
        )}
      </header>

      <main
        id="top"
        className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-10"
      >
        {children}
      </main>

      <footer className="border-t border-hairline bg-sheet/80">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1.5">
            <img src="/logo.svg" alt="SutureAI" className="h-6 w-auto" />
            <p className="text-xs font-medium text-ink">{footerNote}</p>
            {footerSubnote && (
              <p className="text-xs text-ink-muted">{footerSubnote}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted">
            {contactEmail && (
              <a
                href={`mailto:${contactEmail}`}
                className="font-medium text-brand hover:underline"
              >
                {contactLabel}
              </a>
            )}
            <span className="font-mono text-[11px]">
              © {new Date().getFullYear()} {site?.brand?.name || "SutureAI"}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
