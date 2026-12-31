"use client";
import { useEffect, useMemo, useState } from "react";
import { fetchJsonResult, type JsonReadResult } from "@/lib/api/client";

type StressSignal = {
  key: string;
  label: string;
  score: number;
  weight: number;
  detail: string;
};

type StressIndexData = {
  companyId: string;
  generatedAt: string;
  score: number;
  level: "CALM" | "MODERATE" | "ELEVATED" | "CRITICAL";
  headline: string;
  signals: StressSignal[];
  drivers: StressSignal[];
};

const FALLBACK: StressIndexData = {
  companyId: "companyA",
  generatedAt: new Date().toISOString(),
  score: 42,
  level: "MODERATE",
  headline:
    "Moderate pressure. A few operational areas deserve attention this week.",
  signals: [
    { key: "cashRunway", label: "Cash Runway", score: 75, weight: 0.28, detail: "3.2 months of cash runway" },
    { key: "payrollCoverage", label: "Payroll Coverage", score: 45, weight: 0.28, detail: "Cash covers payroll 1.9x" },
    { key: "arPressure", label: "Receivables Pressure", score: 70, weight: 0.16, detail: "26% of receivables at risk" },
    { key: "techEfficiency", label: "Team Efficiency", score: 25, weight: 0.12, detail: "Average tech efficiency 78/100" },
    { key: "profitVariability", label: "Profit Variability", score: 15, weight: 0.1, detail: "11% of recent jobs below 25% margin" },
    { key: "marginPressure", label: "Margin Pressure", score: 30, weight: 0.06, detail: "EBITDA margin 16.4%" },
  ],
  drivers: [
    { key: "cashRunway", label: "Cash Runway", score: 75, weight: 0.28, detail: "3.2 months of cash runway" },
    { key: "arPressure", label: "Receivables Pressure", score: 70, weight: 0.16, detail: "26% of receivables at risk" },
    { key: "payrollCoverage", label: "Payroll Coverage", score: 45, weight: 0.28, detail: "Cash covers payroll 1.9x" },
  ],
};

const LEVEL_STYLES: Record<StressIndexData["level"], { badge: string; accent: string }> = {
  CALM: { badge: "bg-led-favorable/10 text-led-favorable border-led-favorable/20", accent: "text-led-favorable" },
  MODERATE: { badge: "bg-led-attention/10 text-led-attention border-led-attention/20", accent: "text-led-attention" },
  ELEVATED: { badge: "bg-led-attention/10 text-led-attention border-led-attention/20", accent: "text-led-attention" },
  CRITICAL: { badge: "bg-led-unfavorable/10 text-led-unfavorable border-led-unfavorable/20", accent: "text-led-unfavorable" },
};

function scoreColor(score: number): string {
  if (score >= 75) return "#ef4444";
  if (score >= 50) return "#f97316";
  if (score >= 25) return "#eab308";
  return "#22c55e";
}

function Gauge({ score, size = 150 }: { score: number; size?: number }) {
  const s = 10;
  const r = (size - s) / 2;
  const c = 2 * Math.PI * r;
  const filled = (score / 100) * c;
  const color = scoreColor(score);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#dce3de" strokeWidth={s} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={s}
        strokeDasharray={`${filled} ${c - filled}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="48%" textAnchor="middle" dominantBaseline="central" fill="#17231f" fontSize="40" fontWeight="700">
        {score}
      </text>
      <text x="50%" y="68%" textAnchor="middle" dominantBaseline="central" fill="#586963" fontSize="12">
        / 100
      </text>
    </svg>
  );
}

type Props = { companyId: string };

export default function FounderStressIndexCard({ companyId }: Props) {
  const [result, setResult] = useState<JsonReadResult<StressIndexData> | null>(null);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const url = useMemo(
    () => `/api/stress-index/${encodeURIComponent(companyId)}`,
    [companyId]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const next = await fetchJsonResult<StressIndexData>(url);
      if (!cancelled) {
        setResult(next);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [url, reloadKey]);

  return (
    <section>
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.09em] text-led-slate">
          Founder Stress Index
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-led-graphite">
          Founder Stress Index
        </h2>
      </div>

      <div className="rounded-[6px] border border-led-line bg-led-white p-6">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-6 w-3/4 rounded bg-led-line" />
            <div className="h-4 w-full rounded bg-led-line" />
            <div className="h-32 w-full rounded bg-led-line" />
          </div>
        ) : result?.ok ? (
          <StressContent data={result.data} source={result.source} />
        ) : companyId ? (
          <UnavailableState
            status={result?.ok === false ? result.status : null}
            onRetry={() => setReloadKey((k) => k + 1)}
          />
        ) : (
          <StressContent data={FALLBACK} source="demo" />
        )}
      </div>
    </section>
  );
}

function StressContent({
  data,
  source,
}: {
  data: StressIndexData;
  source: "live" | "demo" | "unknown";
}) {
  const levelStyle = LEVEL_STYLES[data.level] ?? LEVEL_STYLES.MODERATE;

  return (
    <>
      {source !== "live" && (
        <div
          role="note"
          className="mb-5 rounded-[6px] border border-led-attention/25 bg-led-attention/10 px-4 py-3 text-xs leading-5 text-led-attention"
        >
          {source === "demo"
            ? "Showing the worked example, not your books. This demo score is sample data."
            : "The source label was not returned. Treat this score as unverified until the live read is confirmed."}
        </div>
      )}

      {/* Score + headline */}
      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <Gauge score={data.score} />
        <div>
          <span className={`inline-block rounded-[4px] border px-3 py-1 text-xs font-semibold ${levelStyle.badge}`}>
            {data.level}
          </span>
          <p className="mt-3 text-sm leading-6 text-led-slate">{data.headline}</p>
          <p className="mt-2 text-xs text-led-unverified">
            0 = calm &middot; 100 = crisis &middot; generated {new Date(data.generatedAt).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Signal breakdown */}
      <div className="mt-6">
        <h4 className="mb-3 text-sm font-semibold uppercase tracking-[0.09em] text-led-slate">
          What is driving the number
        </h4>
        <div className="space-y-3">
          {data.signals.map((signal) => (
            <div key={signal.key} className="rounded-[6px] border border-led-line bg-led-ivory p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-led-graphite">{signal.label}</p>
                  <p className="mt-0.5 truncate text-xs text-led-slate">{signal.detail}</p>
                </div>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-led-graphite">{signal.score}</span>
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-led-line">
                <div
                  className="h-1.5 rounded-full"
                  style={{ width: `${signal.score}%`, backgroundColor: scoreColor(signal.score) }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top drivers */}
      <div className="mt-6">
        <h4 className="mb-2 text-sm font-semibold uppercase tracking-[0.09em] text-led-slate">
          Top pressure points
        </h4>
        <div className="flex flex-wrap gap-2">
          {data.drivers.map((driver) => (
            <span key={driver.key} className="rounded-[4px] border border-led-line bg-led-ivory px-3 py-1 text-xs text-led-slate">
              {driver.label} <span className={levelStyle.accent}>{driver.score}</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

function UnavailableState({
  status,
  onRetry,
}: {
  status: number | null;
  onRetry: () => void;
}) {
  const sessionRefused = status === 401 || status === 403;

  return (
    <div role="alert" className="rounded-[6px] border border-led-attention/25 bg-led-attention/5 p-5">
      <p className="text-sm font-semibold text-led-attention">
        {sessionRefused
          ? "Your session has ended, so your stress index cannot be shown."
          : "Your stress index could not be loaded."}
      </p>
      <p className="mt-2 text-sm leading-6 text-led-slate">
        {sessionRefused
          ? "Sign in again to see your own figures. Nothing is displayed here in the meantime, because the only score available without a live read is a sample company's."
          : "The live read failed, so the sample score is not being shown as yours. Your financial data has not been replaced with demo data."}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {sessionRefused ? (
          <a
            href="/login"
            className="rounded-[4px] border border-led-attention/40 px-3 py-1.5 text-xs font-semibold text-led-attention transition hover:border-led-attention hover:text-led-graphite"
          >
            Sign in
          </a>
        ) : (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-[4px] border border-led-line px-3 py-1.5 text-xs font-semibold text-led-graphite transition hover:border-led-capital hover:text-led-capital"
          >
            Try again
          </button>
        )}
        {status !== null && (
          <span className="font-mono text-xs text-led-unverified">HTTP {status}</span>
        )}
      </div>
    </div>
  );
}
