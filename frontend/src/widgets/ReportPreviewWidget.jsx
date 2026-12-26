import React, { useEffect, useId, useRef, useState } from "react";
import { apiClient } from "../api/client.js";
import { ScoreRing } from "../components/Icons.jsx";
import { useI18n } from "../i18n/index.jsx";

const SEVERITY_STYLES = {
  error: {
    dot: "bg-bad",
    badge: "border-bad-line bg-bad-soft text-bad",
    chipActive: "border-bad bg-bad-soft text-ink ring-2 ring-bad/20",
    labelKey: "severityError",
  },
  warning: {
    dot: "bg-warn",
    badge: "border-warn-line bg-warn-soft text-warn",
    chipActive: "border-warn bg-warn-soft text-ink ring-2 ring-warn/20",
    labelKey: "severityWarning",
  },
  normal: {
    dot: "bg-good",
    badge: "border-good-line bg-good-soft text-good",
    chipActive: "border-good bg-good-soft text-ink ring-2 ring-good/20",
    labelKey: "severityNormal",
  },
};

const VIEW_TABS = ["timeline", "dimensions"];
const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

function getSeverityStyle(severity) {
  return SEVERITY_STYLES[severity] || SEVERITY_STYLES.normal;
}

export default function ReportPreviewWidget() {
  const { t, pick } = useI18n();
  const baseId = useId();
  const tabRefs = useRef({});
  const ribbonRefs = useRef({});
  const chipRefs = useRef({});

  const [report, setReport] = useState(null);
  const [state, setState] = useState("loading");
  const [activeTab, setActiveTab] = useState("timeline");
  const [selectedEventId, setSelectedEventId] = useState(null);

  useEffect(() => {
    let active = true;
    apiClient
      .getReportPreview()
      .then((data) => {
        if (!active) return;
        setReport(data);
        setSelectedEventId(data?.events?.[0]?.id || null);
        setState("ready");
      })
      .catch(() => {
        if (active) setState("error");
      });

    return () => {
      active = false;
    };
  }, []);

  if (state === "loading") {
    return (
      <div role="status" aria-live="polite" className="sheet-card p-6 text-sm text-ink-muted">
        {t("showcaseLoading")}
      </div>
    );
  }

  if (state === "error" || !report) {
    return (
      <div role="alert" className="sheet-card border-bad-line bg-bad-soft/60 p-6 text-sm text-bad">
        {t("showcaseError")}
      </div>
    );
  }

  const events = report.events || [];
  const dimensions = report.dimensions || [];
  const selectedEvent =
    events.find((ev) => ev.id === selectedEventId) || events[0] || null;
  const durationSeconds = report.durationSeconds || 100;
  const eventIds = events.map((ev) => ev.id);
  const timelineHintId = `${baseId}-timeline-hint`;
  const evidenceId = `${baseId}-evidence`;
  const evidenceHeadingId = `${baseId}-evidence-heading`;

  const handleNavKeyDown = (e, index, items, onSelect, refs, allowVertical = false) => {
    if (!items.length || e.altKey || e.ctrlKey || e.metaKey) return;
    let next = null;
    if (e.key === "ArrowRight" || (allowVertical && e.key === "ArrowDown")) next = (index + 1) % items.length;
    else if (e.key === "ArrowLeft" || (allowVertical && e.key === "ArrowUp")) next = (index - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    if (next === null) return;
    e.preventDefault();
    onSelect(items[next]);
    refs.current[items[next]]?.focus();
  };

  return (
    <article className="sheet-card overflow-hidden border-t-[3px] border-t-brand">
      {/* Report Header */}
      <div className="border-b border-hairline bg-paper/60 p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <ScoreRing score={report.overallScore} max={100} size={80} strokeWidth={6.5} />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                  {t("reportLabel")}
                </span>
                <span className="rounded-md border border-warn-line bg-warn-soft px-2 py-0.5 text-[11px] font-medium text-warn">
                  {pick(report.statusBadge)}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-ink sm:text-xl">
                {pick(report.taskName)}
              </h3>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                <span>
                  {t("reportDuration")}:{" "}
                  <strong className="font-medium text-ink">
                    {pick(report.durationLabel)}
                  </strong>
                </span>
                <span>
                  {t("reportVsLast")}:{" "}
                  <strong className="font-mono font-semibold text-good">
                    {report.deltaLabel}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          {/* Segmented View Switcher */}
          <div
            className="grid grid-cols-2 rounded-xl border border-hairline bg-sheet p-1 sm:inline-flex"
            role="tablist"
            aria-label="Report preview views"
            aria-orientation="horizontal"
          >
            <button
              id={`${baseId}-tab-timeline`} ref={(el) => { tabRefs.current.timeline = el; }}
              type="button"
              role="tab"
              aria-selected={activeTab === "timeline"}
              aria-controls={`${baseId}-panel-timeline`} tabIndex={activeTab === "timeline" ? 0 : -1}
              onClick={() => setActiveTab("timeline")}
              onKeyDown={(e) => handleNavKeyDown(e, 0, VIEW_TABS, setActiveTab, tabRefs)}
              className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm ${FOCUS_RING} ${
                activeTab === "timeline"
                  ? "bg-brand text-white"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {t("reportTabTimeline")}
            </button>
            <button
              id={`${baseId}-tab-dimensions`} ref={(el) => { tabRefs.current.dimensions = el; }}
              type="button"
              role="tab"
              aria-selected={activeTab === "dimensions"}
              aria-controls={`${baseId}-panel-dimensions`} tabIndex={activeTab === "dimensions" ? 0 : -1}
              onClick={() => setActiveTab("dimensions")}
              onKeyDown={(e) => handleNavKeyDown(e, 1, VIEW_TABS, setActiveTab, tabRefs)}
              className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm ${FOCUS_RING} ${
                activeTab === "dimensions"
                  ? "bg-brand text-white"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {t("reportTabDimensions")}
            </button>
          </div>
        </div>

        {/* Confidence Notice Banner */}
        <div className="mt-4 flex flex-col gap-1 rounded-xl border border-warn-line bg-warn-soft/80 px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:gap-3">
          <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-warn">
            <span aria-hidden="true">▲</span>
            {pick(report.confidenceLabel)}
          </span>
          <span className="leading-relaxed text-ink-body">
            {pick(report.confidenceNotice)}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-6">
          <div
            hidden={activeTab !== "timeline"}
            id={`${baseId}-panel-timeline`} role="tabpanel" aria-labelledby={`${baseId}-tab-timeline`} tabIndex={0}
            className={`space-y-5 rounded-xl ${FOCUS_RING}`}
          >
            {/* Priority Focus Summary */}
            <div className="rounded-xl border border-brand-line bg-brand-soft/60 px-4 py-3">
              <p className="text-sm font-semibold text-ink">
                {pick(report.focusTitle)}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-body sm:text-sm">
                {pick(report.focusSummary)}
              </p>
            </div>

            {/* Visual Timeline Ribbon */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span id={timelineHintId}>{t("reportTimelineHint")}</span>
                <span className="font-mono text-[11px]">
                  0:00 — {pick(report.durationLabel)}
                </span>
              </div>

              <div role="group" aria-labelledby={timelineHintId} className="relative h-8 rounded-full border border-hairline bg-paper px-3">
                <div aria-hidden="true" className="absolute inset-x-4 top-1/2 h-1 -translate-y-1/2 rounded-full bg-hairline" />
                {events.map((ev, index) => {
                  const pct = Math.max(
                    6,
                    Math.min(94, (ev.timeSeconds / durationSeconds) * 100)
                  );
                  const style = getSeverityStyle(ev.severity);
                  const isActive = selectedEvent?.id === ev.id;
                  return (
                    <button
                      key={ev.id}
                      ref={(el) => { ribbonRefs.current[ev.id] = el; }}
                      type="button"
                      onClick={() => setSelectedEventId(ev.id)}
                      onKeyDown={(e) => handleNavKeyDown(e, index, eventIds, setSelectedEventId, ribbonRefs)}
                      style={{ left: `${pct}%` }}
                      aria-pressed={isActive} aria-controls={selectedEvent ? evidenceId : undefined}
                      aria-label={`${ev.timeLabel} ${pick(ev.title)}`}
                      className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white transition-transform ${FOCUS_RING} ${
                        style.dot
                      } ${
                        isActive
                          ? "z-10 h-5 w-5 scale-110 ring-4 ring-brand/25"
                          : "h-3.5 w-3.5 opacity-85 hover:scale-110"
                      }`}
                    />
                  );
                })}
              </div>

              {/* Thumb-friendly Event Chips */}
              <div role="group" aria-labelledby={timelineHintId} className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {events.map((ev, index) => {
                  const style = getSeverityStyle(ev.severity);
                  const isActive = selectedEvent?.id === ev.id;
                  return (
                    <button
                      key={ev.id}
                      ref={(el) => { chipRefs.current[ev.id] = el; }}
                      type="button"
                      onClick={() => setSelectedEventId(ev.id)}
                      onKeyDown={(e) => handleNavKeyDown(e, index, eventIds, setSelectedEventId, chipRefs, true)}
                      aria-pressed={isActive} aria-controls={selectedEvent ? evidenceId : undefined}
                      className={`flex min-h-[46px] items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all ${FOCUS_RING} ${
                        isActive
                          ? style.chipActive
                          : "border-hairline bg-sheet text-ink-body hover:border-brand/40 hover:bg-paper"
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 shrink-0 rounded-full ${style.dot}`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-mono text-[11px] font-semibold text-ink-muted">
                          {ev.timeLabel}
                        </span>
                        <span className="block truncate text-xs font-medium text-ink">
                          {pick(ev.title)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Event Evidence Sheet */}
            {selectedEvent && (() => {
              const style = getSeverityStyle(selectedEvent.severity);
              return (
                <div
                  id={evidenceId} role="region" aria-labelledby={evidenceHeadingId} aria-live="polite"
                  className="rounded-2xl border border-hairline bg-paper p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-ink px-2 py-0.5 font-mono text-xs font-semibold text-white">
                        {selectedEvent.timeLabel}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-xs font-medium ${style.badge}`}
                      >
                        {t(style.labelKey)}
                      </span>
                      <h4 id={evidenceHeadingId} className="text-sm font-semibold text-ink sm:text-base">
                        {pick(selectedEvent.title)}
                      </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {typeof selectedEvent.impactPoints === "number" && (
                        <span className="rounded-md border border-bad-line bg-bad-soft px-2 py-0.5 font-mono text-xs font-semibold text-bad">
                          -{selectedEvent.impactPoints} {t("reportImpactUnit")}
                        </span>
                      )}
                      {selectedEvent.appealable && (
                        <span className="rounded-md border border-brand-line bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand">
                          {t("reportAppealable")}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div className="rounded-xl border border-hairline bg-sheet p-3.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                        {t("reportObservation")}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-body">
                        {pick(selectedEvent.observation)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-hairline bg-sheet p-3.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-brand">
                        {t("reportDrill")}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-body">
                        {pick(selectedEvent.drill)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-hairline bg-sheet p-3.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-good">
                        {t("reportReview")}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-body">
                        {pick(selectedEvent.reviewNote)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
          {/* Five Dimensions Breakdown */}
          <div
            hidden={activeTab !== "dimensions"}
            id={`${baseId}-panel-dimensions`} role="tabpanel" aria-labelledby={`${baseId}-tab-dimensions`} tabIndex={0}
            className={`${activeTab === "dimensions" ? "grid" : "hidden"} grid-cols-1 gap-3 rounded-xl md:grid-cols-2 ${FOCUS_RING}`}
          >
            {dimensions.map((dim) => (
              <div
                key={dim.key}
                className="rounded-xl border border-hairline bg-paper p-4"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h4 id={`${baseId}-dim-${dim.key}`} className="text-sm font-semibold text-ink">
                    {pick(dim.name)}
                  </h4>
                  <span className="font-mono text-sm font-semibold text-brand">
                    {dim.score}
                    <span className="text-xs font-normal text-ink-muted">/100</span>
                  </span>
                </div>
                <div
                  role="progressbar" aria-labelledby={`${baseId}-dim-${dim.key}`}
                  aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.max(0, Math.min(100, dim.score))}
                  className="mt-2 h-2 overflow-hidden rounded-full bg-hairline"
                >
                  <div
                    className="h-full rounded-full bg-brand transition-all duration-300"
                    style={{ width: `${Math.max(0, Math.min(100, dim.score))}%` }}
                  />
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-ink-body sm:text-sm">
                  {pick(dim.summary)}
                </p>
              </div>
            ))}
          </div>
      </div>
    </article>
  );
}
