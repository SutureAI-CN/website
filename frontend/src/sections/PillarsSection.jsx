import React from "react";
import { DomainIcon } from "../components/Icons.jsx";
import { useI18n } from "../i18n/index.jsx";

export default function PillarsSection({ heading, pillars }) {
  const { t, pick } = useI18n();

  if (!pillars || pillars.length === 0) {
    return null;
  }

  return (
    <section id="pillars" className="scroll-mt-24 space-y-6">
      <div className="max-w-2xl space-y-2">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-brand">
          {pick(heading?.eyebrow, t("pillarsEyebrow"))}
        </p>
        <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {pick(heading?.title, t("pillarsTitle"))}
        </h2>
        <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
          {pick(heading?.subtitle, t("pillarsSubtitle"))}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {pillars.map((pillar) => (
          <article
            key={pillar.id}
            className="sheet-card flex flex-col gap-4 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-line bg-brand-soft text-brand">
                <DomainIcon name={pillar.icon} className="h-5 w-5" />
              </span>
              <span className="font-mono text-[11px] font-medium text-ink-muted">
                {pick(pillar.eyebrow)}
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold leading-snug text-ink">
                {pick(pillar.title)}
              </h3>
              <p className="text-sm leading-relaxed text-ink-body">
                {pick(pillar.description)}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
