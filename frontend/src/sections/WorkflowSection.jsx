import React from "react";
import { DomainIcon } from "../components/Icons.jsx";
import { useI18n } from "../i18n/index.jsx";

export default function WorkflowSection({ heading, steps }) {
  const { t, pick } = useI18n();

  if (!steps || steps.length === 0) {
    return null;
  }

  return (
    <section id="workflow" className="scroll-mt-24 space-y-6">
      <div className="max-w-2xl space-y-2">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-brand">
          {pick(heading?.eyebrow, t("workflowEyebrow"))}
        </p>
        <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {pick(heading?.title, t("workflowTitle"))}
        </h2>
        <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
          {pick(heading?.subtitle, t("workflowSubtitle"))}
        </p>
      </div>

      <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {steps.map((item) => (
          <li
            key={item.id}
            className="sheet-card relative flex flex-col gap-4 p-5 sm:p-6"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-paper text-brand">
                <DomainIcon name={item.icon} className="h-5 w-5" />
              </span>
              <span className="font-mono text-xs font-semibold tracking-widest text-brand">
                STEP {item.step}
              </span>
            </div>

            <div className="space-y-2">
              <h3 className="text-base font-semibold text-ink">
                {pick(item.title)}
              </h3>
              <p className="text-sm leading-relaxed text-ink-body">
                {pick(item.description)}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
