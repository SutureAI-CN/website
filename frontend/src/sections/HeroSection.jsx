import React from "react";
import { isPublicUrl } from "../api/client.js";
import { ScoreRing, SutureRule } from "../components/Icons.jsx";
import { useI18n } from "../i18n/index.jsx";

function PosterEvidenceSnapshot({ snapshot, pick }) {
  if (!snapshot) return null;

  const metrics = snapshot.metrics || [];

  return (
    <div className="space-y-3">
      {/* Top strip: Video + Motion waveform echoing the poster */}
      <div className="rounded-2xl border border-hairline bg-paper p-4">
        <div className="mb-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-ink">
            {pick(snapshot.evidenceCaption, "Video + Motion Evidence")}
          </span>
          <span className="rounded-md border border-brand-line bg-brand-soft px-2 py-0.5 font-mono text-[11px] font-medium text-brand">
            {pick(snapshot.pauseLabel, "Pause · 0.8s – 2.4s")}
          </span>
        </div>

        <svg
          viewBox="0 0 320 62"
          className="h-14 w-full"
          role="img"
          aria-label={pick(snapshot.evidenceCaption, "Motion evidence waveform")}
        >
          {/* Highlighted pause window */}
          <rect
            x="84"
            y="6"
            width="150"
            height="42"
            rx="6"
            fill="#eef2fc"
            stroke="#c7d3f1"
            strokeWidth="1"
          />
          <line
            x1="84"
            y1="6"
            x2="84"
            y2="48"
            stroke="#4f69c2"
            strokeDasharray="3 3"
            strokeWidth="1.2"
          />
          <line
            x1="234"
            y1="6"
            x2="234"
            y2="48"
            stroke="#4f69c2"
            strokeDasharray="3 3"
            strokeWidth="1.2"
          />
          {/* Baseline */}
          <line x1="8" y1="48" x2="312" y2="48" stroke="#d9d3c6" strokeWidth="1" />
          {/* Stylized wrist speed curve */}
          <path
            d="M 10 34 C 24 22, 34 15, 48 25 C 60 33, 70 14, 84 40 L 234 41 C 248 40, 260 19, 276 22 C 292 25, 300 30, 310 35"
            fill="none"
            stroke="#26365f"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Timestamps */}
          <text x="10" y="59" fill="#626d87" fontSize="9.5" fontFamily="monospace">
            0.0 s
          </text>
          <text x="74" y="59" fill="#4f69c2" fontSize="9.5" fontFamily="monospace">
            0.8 s
          </text>
          <text x="222" y="59" fill="#4f69c2" fontSize="9.5" fontFamily="monospace">
            2.4 s
          </text>
          <text x="282" y="59" fill="#626d87" fontSize="9.5" fontFamily="monospace">
            3.2 s
          </text>
        </svg>
      </div>

      {/* Evidence connector */}
      <div className="flex items-center justify-center gap-2 text-[11px] font-medium text-brand">
        <span className="h-px w-8 bg-brand-line" aria-hidden="true" />
        <span>↓ {pick(snapshot.kicker, "Post-Practice Feedback")}</span>
        <span className="h-px w-8 bg-brand-line" aria-hidden="true" />
      </div>

      {/* Bottom warm-paper Training Report card echoing the poster */}
      <div className="overflow-hidden rounded-2xl border border-hairline border-t-[3px] border-t-brand bg-sheet p-4 shadow-sheet sm:p-5">
        <div className="flex items-start justify-between gap-3 border-b border-hairline pb-3">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-ink-muted">
              SUTUREAI
            </p>
            <h2 className="mt-0.5 text-base font-semibold text-ink">
              {pick(snapshot.title, "Training Report")}
            </h2>
            <p className="text-xs text-ink-muted">
              {pick(snapshot.subtitle, "Simple Suturing Practice")}
            </p>
          </div>
          <span className="shrink-0 rounded-lg border border-warn-line bg-warn-soft px-2.5 py-1 text-[11px] font-medium text-warn">
            {pick(snapshot.statusBadge, "Pending Review")}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <ScoreRing
            score={snapshot.score ?? 74}
            max={snapshot.scoreMax ?? 100}
            size={74}
            strokeWidth={6}
          />
          <div className="grid flex-1 grid-cols-2 gap-2.5">
            {metrics.map((metric, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-hairline bg-paper px-3 py-2"
              >
                <p className="text-[11px] text-ink-muted">{pick(metric.label)}</p>
                <p className="mt-0.5 text-sm font-semibold text-ink">
                  {pick(metric.value)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3.5 rounded-xl border border-warn-line bg-warn-soft/80 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-warn">
            <span aria-hidden="true">▲</span>
            <span>{pick(snapshot.confidenceBadge, "Medium Confidence")}</span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-ink-body">
            {pick(snapshot.confidenceNote)}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function HeroSection({ site }) {
  const { t, pick } = useI18n();

  const eyebrow = pick(site?.brand?.eyebrow, t("eyebrow"));
  const tagline = pick(site?.brand?.tagline, t("defaultTagline"));
  const heroSummary = pick(site?.brand?.heroSummary, t("defaultHeroSummary"));
  const primaryCta = pick(site?.brand?.primaryCta, t("primaryCta"));
  const secondaryCta = pick(site?.brand?.secondaryCta, t("secondaryCta"));
  const rawPlatformUrl = site?.platformUrl || site?.links?.platformUrl || "";
  const platformUrl = isPublicUrl(rawPlatformUrl) ? rawPlatformUrl : "";
  const platformLabel = pick(site?.links?.platformLabel, t("openPlatform"));

  return (
    <section className="sheet-card relative overflow-hidden p-5 sm:p-8 lg:p-10">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-5 lg:col-span-6">
          <span className="eyebrow-pill">{eyebrow}</span>

          <div className="space-y-3.5">
            <h1 className="text-[28px] font-semibold leading-[1.2] tracking-tight text-ink sm:text-4xl sm:leading-[1.15]">
              {tagline}
            </h1>
            <p className="text-sm leading-relaxed text-ink-body sm:text-base">
              {heroSummary}
            </p>
          </div>

          <SutureRule />

          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
            <a href="#report-demo" className="btn-primary w-full sm:w-auto">
              <span>{primaryCta}</span>
              <span aria-hidden="true">↓</span>
            </a>

            {platformUrl ? (
              <a
                href={platformUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary w-full sm:w-auto"
              >
                <span>{platformLabel}</span>
                <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <a href="#workflow" className="btn-secondary w-full sm:w-auto">
                <span>{secondaryCta}</span>
              </a>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <PosterEvidenceSnapshot snapshot={site?.heroSnapshot} pick={pick} />
        </div>
      </div>
    </section>
  );
}
