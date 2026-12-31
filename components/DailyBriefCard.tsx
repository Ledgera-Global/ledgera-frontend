"use client";
import { useEffect, useMemo, useState } from "react";
import { fetchJson } from "@/lib/api/client";

type DailyBriefData = {
  financialHealth: {
    grossMarginToday: number;
    ebitdaToday: number;
    revenuePace: number;
    cashRunway: number;
    payrollRisk: "low" | "medium" | "high";
  };
  operationalIntelligence: {
    technicianProfitability: number;
    branchRankings: number;
    callbackCost: number;
    membershipHealth: number;
    truckUtilization: number;
  };
  aiAlerts: string[];
};

const FALLBACK: DailyBriefData = {
  financialHealth: {
    grossMarginToday: 42.5,
    ebitdaToday: 185_000,
    revenuePace: 920_000,
    cashRunway: 14,
    payrollRisk: "low",
  },
  operationalIntelligence: {
    technicianProfitability: 78,
    branchRankings: 3,
    callbackCost: 12_400,
    membershipHealth: 84,
    truckUtilization: 71,
  },
  aiAlerts: [
    "Revenue pacing 8% ahead of forecast this month",
    "Tech #3 idle rate increased 12% - investigate dispatch gaps",
    "Callback cost trending 5% lower week-over-week",
  ],
};

function toNum(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/**
 * Normalize the daily-brief payload into the shape this card renders.
 * Supports both the canonical contract (`financialHealth` / `operationalIntelligence` / `aiAlerts`)
 * and the legacy API shape (`financial` / `operational` / `alerts`) so a mismatched
 * payload can never crash the Command Center page.
 */
function normalizeBrief(raw: unknown): DailyBriefData {
  const d = (raw ?? {}) as Record<string, unknown>;
  const financial = ((d.financialHealth ?? d.financial) ?? {}) as Record<string, unknown>;
  const operational = ((d.operationalIntelligence ?? d.operational) ?? {}) as Record<string, unknown>;

  const riskValue = String(financial.payrollRisk ?? FALLBACK.financialHealth.payrollRisk).toLowerCase();
  const payrollRisk: "low" | "medium" | "high" =
    riskValue === "low" || riskValue === "medium" || riskValue === "high"
      ? riskValue
      : FALLBACK.financialHealth.payrollRisk;

  const alerts = Array.isArray(d.aiAlerts)
    ? (d.aiAlerts as string[])
    : Array.isArray(d.alerts)
    ? (d.alerts as string[])
    : FALLBACK.aiAlerts;

  return {
    financialHealth: {
      grossMarginToday: toNum(financial.grossMarginToday, FALLBACK.financialHealth.grossMarginToday),
      ebitdaToday: toNum(financial.ebitdaToday, FALLBACK.financialHealth.ebitdaToday),
      revenuePace: toNum(financial.revenuePace, FALLBACK.financialHealth.revenuePace),
      cashRunway: toNum(financial.cashRunway, FALLBACK.financialHealth.cashRunway),
      payrollRisk,
    },
    operationalIntelligence: {
      technicianProfitability: toNum(operational.technicianProfitability, FALLBACK.operationalIntelligence.technicianProfitability),
      branchRankings: toNum(operational.branchRankings, FALLBACK.operationalIntelligence.branchRankings),
      callbackCost: toNum(operational.callbackCost, FALLBACK.operationalIntelligence.callbackCost),
      membershipHealth: toNum(operational.membershipHealth, FALLBACK.operationalIntelligence.membershipHealth),
      truckUtilization: toNum(operational.truckUtilization, FALLBACK.operationalIntelligence.truckUtilization),
    },
    aiAlerts: alerts.length > 0 ? alerts : FALLBACK.aiAlerts,
  };
}

function fmt(v: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(v);
}

function pct(v: number) {
  return v.toFixed(1) + "%";
}

type DailyBriefCardProps = { companyId: string };

export default function DailyBriefCard({ companyId }: DailyBriefCardProps) {
  const [data, setData] = useState<DailyBriefData | null>(null);
  const [loading, setLoading] = useState(true);

  const url = useMemo(
    () => `/api/daily-brief/${encodeURIComponent(companyId)}`,
    [companyId]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const result = await fetchJson<unknown>(url, FALLBACK);
      if (!cancelled) {
        setData(normalizeBrief(result));
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [url]);

  const d = data ?? FALLBACK;

  const payrollRiskColor =
    d.financialHealth.payrollRisk === "low"
      ? "text-led-favorable"
      : d.financialHealth.payrollRisk === "medium"
      ? "text-led-attention"
      : "text-led-unfavorable";

  return (
    <section>
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.09em] text-led-slate">
          AI Daily Brief
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-led-graphite">
          AI Daily Brief
        </h2>
      </div>

      <div className="rounded-[6px] border border-led-line bg-led-white p-6">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-6 w-3/4 rounded bg-led-line" />
            <div className="h-4 w-full rounded bg-led-line" />
            <div className="h-20 w-full rounded bg-led-line" />
          </div>
        ) : (
          <>
            {/* Financial Health */}
            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.09em] text-led-slate">
                Financial Health
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                <div className="rounded-[6px] border border-led-line bg-led-ivory p-3 text-center">
                  <p className="text-xs text-led-slate">Gross Margin</p>
                  <p className="mt-1 text-base font-semibold tabular-nums text-led-favorable">{pct(d.financialHealth.grossMarginToday)}</p>
                </div>
                <div className="rounded-[6px] border border-led-line bg-led-ivory p-3 text-center">
                  <p className="text-xs text-led-slate">EBITDA Today</p>
                  <p className="mt-1 text-base font-semibold tabular-nums text-led-graphite">{fmt(d.financialHealth.ebitdaToday)}</p>
                </div>
                <div className="rounded-[6px] border border-led-line bg-led-ivory p-3 text-center">
                  <p className="text-xs text-led-slate">Revenue Pace</p>
                  <p className="mt-1 text-base font-semibold tabular-nums text-led-graphite">{fmt(d.financialHealth.revenuePace)}</p>
                </div>
                <div className="rounded-[6px] border border-led-line bg-led-ivory p-3 text-center">
                  <p className="text-xs text-led-slate">Cash Runway</p>
                  <p className="mt-1 text-base font-semibold tabular-nums text-led-graphite">{d.financialHealth.cashRunway} mo</p>
                </div>
                <div className="rounded-[6px] border border-led-line bg-led-ivory p-3 text-center">
                  <p className="text-xs text-led-slate">Payroll Risk</p>
                  <p className={`mt-1 text-base font-semibold ${payrollRiskColor}`}>
                    {d.financialHealth.payrollRisk.charAt(0).toUpperCase() + d.financialHealth.payrollRisk.slice(1)}
                  </p>
                </div>
              </div>
            </div>

            {/* Operational Intelligence */}
            <div className="mt-6">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.09em] text-led-slate">
                Operational Intelligence
              </h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                <div className="rounded-[6px] border border-led-line bg-led-ivory p-3 text-center">
                  <p className="text-xs text-led-slate">Tech Profitability</p>
                  <p className="mt-1 text-base font-semibold tabular-nums text-led-graphite">{d.operationalIntelligence.technicianProfitability}%</p>
                </div>
                <div className="rounded-[6px] border border-led-line bg-led-ivory p-3 text-center">
                  <p className="text-xs text-led-slate">Branch Rankings</p>
                  <p className="mt-1 text-base font-semibold tabular-nums text-led-forest">#{d.operationalIntelligence.branchRankings}</p>
                </div>
                <div className="rounded-[6px] border border-led-line bg-led-ivory p-3 text-center">
                  <p className="text-xs text-led-slate">Callback Cost</p>
                  <p className="mt-1 text-base font-semibold tabular-nums text-led-unfavorable">{fmt(d.operationalIntelligence.callbackCost)}</p>
                </div>
                <div className="rounded-[6px] border border-led-line bg-led-ivory p-3 text-center">
                  <p className="text-xs text-led-slate">Membership Health</p>
                  <p className="mt-1 text-base font-semibold tabular-nums text-led-favorable">{d.operationalIntelligence.membershipHealth}%</p>
                </div>
                <div className="rounded-[6px] border border-led-line bg-led-ivory p-3 text-center">
                  <p className="text-xs text-led-slate">Truck Utilization</p>
                  <p className="mt-1 text-base font-semibold tabular-nums text-led-graphite">{d.operationalIntelligence.truckUtilization}%</p>
                </div>
              </div>
            </div>

            {/* AI Alerts */}
            <div className="mt-6">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.09em] text-led-slate">
                AI Alerts
              </h3>
              <div className="space-y-2">
                {d.aiAlerts.map((alert, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 rounded-[6px] border border-led-attention/20 bg-led-attention/5 px-4 py-3"
                  >
                    <svg className="mt-0.5 h-4 w-4 shrink-0 text-led-attention" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm text-led-graphite">{alert}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
