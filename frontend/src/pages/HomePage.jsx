import React, { useEffect, useState } from "react";
import { apiClient } from "../api/client.js";
import { useI18n } from "../i18n/index.jsx";
import PageShell from "../layout/PageShell.jsx";
import WidgetSlot from "../widgets/WidgetSlot.jsx";

export default function HomePage() {
  const { lang, t, pick } = useI18n();

  const [site, setSite] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [updatesState, setUpdatesState] = useState("loading");
  const [widgets, setWidgets] = useState([]);
  const [widgetsState, setWidgetsState] = useState("loading");

  const [expandedSlug, setExpandedSlug] = useState(null);
  const [detailCache, setDetailCache] = useState({});
  const [detailLoadingSlug, setDetailLoadingSlug] = useState(null);

  useEffect(() => {
    let active = true;

    apiClient
      .getSite()
      .then((data) => {
        if (active) setSite(data);
      })
      .catch(() => {
        // Fallback strings from i18n keep the shell usable even if backend is offline
      });

    apiClient
      .getUpdates()
      .then((data) => {
        if (!active) return;
        setUpdates(data?.items || []);
        setUpdatesState("ready");
      })
      .catch(() => {
        if (active) setUpdatesState("error");
      });

    apiClient
      .getWidgets()
      .then((data) => {
        if (!active) return;
        setWidgets(data?.items || []);
        setWidgetsState("ready");
      })
      .catch(() => {
        if (active) setWidgetsState("error");
      });

    return () => {
      active = false;
    };
  }, []);

  async function toggleUpdate(slug) {
    if (expandedSlug === slug) {
      setExpandedSlug(null);
      return;
    }

    setExpandedSlug(slug);
    if (detailCache[slug]) {
      return;
    }

    setDetailLoadingSlug(slug);
    try {
      const detail = await apiClient.getUpdateDetail(slug);
      setDetailCache((prev) => ({ ...prev, [slug]: detail }));
    } catch {
      setDetailCache((prev) => ({
        ...prev,
        [slug]: { body: t("updatesError") },
      }));
    } finally {
      setDetailLoadingSlug(null);
    }
  }

  const platformUrl = site?.platformUrl || site?.links?.platformUrl || "";
  const platformLabel = pick(site?.links?.platformLabel, t("openPlatform"));
  const tagline = pick(site?.brand?.tagline, t("defaultTagline"));
  const heroSummary = pick(site?.brand?.heroSummary, t("defaultHeroSummary"));
  const sections = site?.sections || [];

  return (
    <PageShell site={site}>
      <div className="space-y-12 sm:space-y-16">
        {/* Hero Starter Section */}
        <section className="sheet-card relative overflow-hidden p-6 sm:p-10">
          <div className="max-w-2xl space-y-5">
            <span className="inline-flex items-center rounded-full border border-brand/20 bg-brand-soft px-3 py-1 text-xs font-medium text-brand">
              {t("eyebrow")}
            </span>

            <div className="space-y-3">
              <img
                src="/logo.svg"
                alt="SutureAI"
                className="h-10 w-auto sm:h-12"
              />
              <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-4xl">
                {tagline}
              </h1>
              <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
                {heroSummary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {platformUrl && (
                <a
                  href={platformUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <span>{platformLabel}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              )}
              <a href="#updates" className="btn-secondary">
                {t("viewUpdates")}
              </a>
            </div>
          </div>
        </section>

        {/* Decoupled Section Placeholders */}
        {sections.length > 0 && (
          <section id="overview" className="scroll-mt-24 space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                {t("overviewHeading")}
              </h2>
              <p className="text-sm text-ink-muted">{t("overviewSubtitle")}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {sections.map((sec) => (
                <article
                  key={sec.id}
                  className="sheet-card flex flex-col justify-between gap-3 p-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-semibold text-ink">
                        {pick(sec.title, sec.id)}
                      </h3>
                      {sec.status === "placeholder" && (
                        <span className="rounded-md border border-hairline bg-paper px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                          {t("placeholderBadge")}
                        </span>
                      )}
                    </div>
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {pick(sec.description, "")}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Markdown-Driven Project Updates Feed */}
        <section id="updates" className="scroll-mt-24 space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              {t("updatesHeading")}
            </h2>
            <p className="text-sm text-ink-muted">{t("updatesSubtitle")}</p>
          </div>

          {updatesState === "loading" && (
            <div className="sheet-card p-6 text-sm text-ink-muted">
              {t("updatesLoading")}
            </div>
          )}

          {updatesState === "error" && (
            <div className="sheet-card border-red-200 bg-red-50/50 p-6 text-sm text-red-700">
              {t("updatesError")}
            </div>
          )}

          {updatesState === "ready" && updates.length === 0 && (
            <div className="sheet-card p-6 text-sm text-ink-muted">
              {t("updatesEmpty")}
            </div>
          )}

          {updatesState === "ready" && updates.length > 0 && (
            <div className="space-y-3">
              {updates.map((item) => {
                const isOpen = expandedSlug === item.slug;
                const title =
                  lang === "zh"
                    ? item.title_zh || item.title_en
                    : item.title_en || item.title_zh;
                const summary =
                  lang === "zh"
                    ? item.summary_zh || item.summary_en
                    : item.summary_en || item.summary_zh;
                const detail = detailCache[item.slug];

                return (
                  <article key={item.slug} className="sheet-card p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                          <time className="font-mono">{item.date}</time>
                          {(item.tags || []).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md border border-hairline bg-paper px-2 py-0.5 font-mono text-[11px] text-ink"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                        <h3 className="text-base font-semibold text-ink sm:text-lg">
                          {title}
                        </h3>
                        {summary && (
                          <p className="text-sm leading-relaxed text-ink-muted">
                            {summary}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleUpdate(item.slug)}
                        className="btn-secondary shrink-0 self-start px-3 py-1.5 text-xs"
                        aria-expanded={isOpen}
                      >
                        {isOpen ? t("collapse") : t("readMore")}
                      </button>
                    </div>

                    {isOpen && (
                      <div className="mt-4 border-t border-hairline pt-4">
                        {detailLoadingSlug === item.slug ? (
                          <p className="text-sm text-ink-muted">
                            {t("loadingDetail")}
                          </p>
                        ) : (
                          <div className="whitespace-pre-line text-sm leading-relaxed text-ink">
                            {detail?.body || ""}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Pluggable Interactive Widget Slot */}
        <section id="widgets" className="scroll-mt-24 space-y-4">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              {t("widgetsHeading")}
            </h2>
            <p className="text-sm text-ink-muted">{t("widgetsSubtitle")}</p>
          </div>

          {widgetsState === "loading" && (
            <div className="sheet-card p-6 text-sm text-ink-muted">
              {t("widgetsLoading")}
            </div>
          )}

          {widgetsState === "error" && (
            <div className="sheet-card border-red-200 bg-red-50/50 p-6 text-sm text-red-700">
              {t("widgetsError")}
            </div>
          )}

          {widgetsState === "ready" && widgets.length === 0 && (
            <div className="sheet-card p-6 text-sm text-ink-muted">
              {t("widgetsEmpty")}
            </div>
          )}

          {widgetsState === "ready" && widgets.length > 0 && (
            <WidgetSlot widgets={widgets} />
          )}
        </section>
      </div>
    </PageShell>
  );
}
