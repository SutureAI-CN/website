import React, { useCallback, useEffect, useRef, useState } from "react";
import { apiClient } from "../api/client.js";
import { useI18n } from "../i18n/index.jsx";

export default function ServiceStatusWidget({ descriptor }) {
  const { t, pick } = useI18n();
  const mountedRef = useRef(true);
  const requestSeqRef = useRef(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorDetail, setErrorDetail] = useState("");

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const runPing = useCallback(async () => {
    const reqId = ++requestSeqRef.current;
    setLoading(true);
    setHasError(false);
    setErrorDetail("");
    try {
      const result = await apiClient.getStatusPing();
      if (!mountedRef.current || reqId !== requestSeqRef.current) return;
      setData(result);
    } catch (err) {
      if (!mountedRef.current || reqId !== requestSeqRef.current) return;
      setHasError(true);
      setErrorDetail(err?.message ? String(err.message) : "");
    } finally {
      if (mountedRef.current && reqId === requestSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    runPing();
  }, [runPing]);

  const title = pick(descriptor?.title, "Live Service Ping");
  const description = pick(descriptor?.description, "");
  const isOnline = !hasError && data?.status === "ok";
  const errorText = errorDetail || t("widgetUnavailable");

  return (
    <div className="sheet-card flex flex-col justify-between gap-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h3 className="text-base font-semibold text-ink">{title}</h3>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                hasError
                  ? "bg-red-50 text-red-700 border border-red-200"
                  : "bg-brand-soft text-brand border border-brand/20"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 rounded-full ${
                  hasError ? "bg-red-500" : isOnline ? "bg-emerald-500" : "bg-brand/60"
                }`}
              />
              {hasError ? t("widgetStatusOffline") : t("widgetStatusOnline")}
            </span>
          </div>
          {description && (
            <p className="text-sm text-ink-muted">{description}</p>
          )}
        </div>

        <button
          type="button"
          onClick={runPing}
          disabled={loading}
          aria-busy={loading}
          className="btn-secondary shrink-0 px-3 py-1.5 text-xs disabled:opacity-60"
        >
          {loading ? t("widgetRefreshing") : t("widgetRefresh")}
        </button>
      </div>

      {hasError ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50/70 px-3.5 py-2.5 text-xs text-red-700"
        >
          {t("widgetUnavailable")} ({errorText})
        </div>
      ) : (
        <dl className="grid grid-cols-1 gap-3 rounded-xl border border-hairline bg-paper/70 p-4 text-xs sm:grid-cols-3">
          <div>
            <dt className="text-ink-muted">{t("widgetVersion")}</dt>
            <dd className="mt-1 font-mono font-medium text-ink">
              {data?.version || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">{t("widgetCheckedAt")}</dt>
            <dd className="mt-1 font-mono text-ink">
              {data?.timestamp
                ? new Date(data.timestamp).toLocaleTimeString()
                : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-ink-muted">{t("widgetModules")}</dt>
            <dd className="mt-1 flex flex-wrap gap-1">
              {(data?.enabled_modules || []).map((mod) => (
                <span
                  key={mod}
                  className="rounded-md border border-hairline bg-sheet px-1.5 py-0.5 font-mono text-[11px] text-ink"
                >
                  {mod}
                </span>
              ))}
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
}
