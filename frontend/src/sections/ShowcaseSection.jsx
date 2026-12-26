import React from "react";
import { useI18n } from "../i18n/index.jsx";
import WidgetSlot from "../widgets/WidgetSlot.jsx";

export default function ShowcaseSection({ heading, widgets, state }) {
  const { t, pick } = useI18n();

  return (
    <section id="report-demo" className="scroll-mt-24 space-y-6">
      <div className="max-w-2xl space-y-2">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-brand">
          {pick(heading?.eyebrow, t("showcaseEyebrow"))}
        </p>
        <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {pick(heading?.title, t("showcaseTitle"))}
        </h2>
        <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
          {pick(heading?.subtitle, t("showcaseSubtitle"))}
        </p>
      </div>

      {state === "loading" && (
        <div
          role="status"
          aria-live="polite"
          className="sheet-card p-6 text-sm text-ink-muted"
        >
          {t("showcaseLoading")}
        </div>
      )}

      {state === "error" && (
        <div
          role="alert"
          className="sheet-card border-bad-line bg-bad-soft/60 p-6 text-sm text-bad"
        >
          {t("showcaseError")}
        </div>
      )}

      {state === "ready" && widgets.length > 0 && <WidgetSlot widgets={widgets} />}
    </section>
  );
}
