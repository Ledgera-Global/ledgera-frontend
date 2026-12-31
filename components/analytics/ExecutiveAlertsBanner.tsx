"use client";
import { useEffect, useMemo, useState } from "react";
import { fetchJson } from "@/lib/api/client";

type AlertSeverity = "critical" | "high" | "positive";

type ExecutiveAlert = {
  type: string;
  emoji: string;
  title: string;
  detail: string;
  severity: AlertSeverity;
  metric: string;
  metricLabel: string;
};

type ExecutiveAlertsResponse = {
  alerts: ExecutiveAlert[];
  generatedAt: string;
};

const FALLBACK: ExecutiveAlertsResponse = { alerts: [], generatedAt: new Date().toISOString() };

function severityBorder(severity: AlertSeverity): string {
  switch (severity) {
    case "critical": return "border-l-led-unfavorable";
    case "high": return "border-l-led-attention";
    case "positive": return "border-l-led-favorable";
  }
}

function severityBg(severity: AlertSeverity): string {
  switch (severity) {
    case "critical": return "bg-led-unfavorable/5";
    case "high": return "bg-led-attention/5";
    case "positive": return "bg-led-favorable/5";
  }
}

function severityMetricColor(severity: AlertSeverity): string {
  switch (severity) {
    case "critical": return "text-led-unfavorable";
    case "high": return "text-led-attention";
    case "positive": return "text-led-favorable";
  }
}

function SeverityIcon({ severity }: { severity: AlertSeverity }) {
  const color = severityMetricColor(severity);
  if (severity === "positive") {
    return (
      <svg className={`h-5 w-5 shrink-0 ${color}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    );
  }
  if (severity === "critical") {
    return (
      <svg className={`h-5 w-5 shrink-0 ${color}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      </svg>
    );
  }
  return (
    <svg className={`h-5 w-5 shrink-0 ${color}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

type ExecutiveAlertsBannerProps = { companyId: string };

export default function ExecutiveAlertsBanner({ companyId }: ExecutiveAlertsBannerProps) {
  const [data, setData] = useState<ExecutiveAlertsResponse>(FALLBACK);
  const [loading, setLoading] = useState(true);

  const url = useMemo(
    () => `/api/executive-alerts/${encodeURIComponent(companyId)}`,
    [companyId]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const result = await fetchJson<ExecutiveAlertsResponse>(url, FALLBACK);
      if (!cancelled) { setData(result); setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, [url]);

  if (loading) {
    return (
      <div className="rounded-[6px] border border-led-line bg-led-white p-4">
        <div className="flex gap-3 overflow-x-auto pb-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 w-72 shrink-0 animate-pulse rounded-[6px] bg-led-line" />
          ))}
        </div>
      </div>
    );
  }

  if (data.alerts.length === 0) return null;

  return (
    <div className="rounded-[6px] border border-led-line bg-led-white p-4">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-led-graphite">Executive Alerts</h3>
          <span className="rounded-[4px] border border-led-forest/20 bg-led-forest/10 px-2 py-0.5 text-[10px] font-medium text-led-forest">
            AI-powered
          </span>
        </div>
        <span className="text-[10px] text-led-unverified">
          Updated {new Date(data.generatedAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>

      <div className="scrollbar-thin flex gap-3 overflow-x-auto pb-2">
        {data.alerts.map((alert) => (
          <div
            key={alert.type}
            className={`w-80 shrink-0 rounded-[6px] border border-led-line ${severityBg(alert.severity)} ${severityBorder(alert.severity)} border-l-4 p-4`}
          >
            <div className="mb-2 flex min-w-0 items-center gap-2">
              <SeverityIcon severity={alert.severity} />
              <span className="truncate text-sm font-semibold text-led-graphite">{alert.title}</span>
            </div>
            <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-led-slate">{alert.detail}</p>
            <div className="flex items-center justify-between">
              <span className={`text-sm font-bold tabular-nums ${severityMetricColor(alert.severity)}`}>
                {alert.metric}
              </span>
              <span className="text-[10px] text-led-unverified">{alert.metricLabel}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
