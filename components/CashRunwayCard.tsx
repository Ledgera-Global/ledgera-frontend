"use client";
import { useEffect, useMemo, useState } from "react";
import { fetchJson } from "@/lib/api/client";

type CashRunwayData = {
  cashOnHand: number;
  netBurnRate: number;
  monthsOfRunway: number;
  payrollRisk: string;
  canMakePayroll: boolean;
  payrollAmount: number;
};

const FALLBACK: CashRunwayData = {
  cashOnHand: 185000,
  netBurnRate: -25000,
  monthsOfRunway: 3.2,
  payrollRisk: "MEDIUM",
  canMakePayroll: true,
  payrollAmount: 98000,
};

function fmt(v: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(v);
}

type Props = { companyId: string };

export default function CashRunwayCard({ companyId }: Props) {
  const [data, setData] = useState<CashRunwayData | null>(null);
  const [loading, setLoading] = useState(true);

  const url = useMemo(
    () => `/api/cash-runway/${encodeURIComponent(companyId)}`,
    [companyId]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const result = await fetchJson<CashRunwayData>(url, FALLBACK);
      if (!cancelled) {
        setData(result);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [url]);

  const d = data ?? FALLBACK;

  const rl = d.payrollRisk.toLowerCase();
  const riskColor =
    rl === "low"
      ? "bg-led-favorable/10 text-led-favorable"
      : rl === "medium"
      ? "bg-led-attention/10 text-led-attention"
      : "bg-led-unfavorable/10 text-led-unfavorable";

  const riskLabel =
    rl === "low"
      ? "Low Risk"
      : rl === "medium"
      ? "Medium Risk"
      : "High Risk";

  const runwayColor =
    d.monthsOfRunway >= 12
      ? "text-led-favorable"
      : d.monthsOfRunway >= 6
      ? "text-led-attention"
      : "text-led-unfavorable";

  const runwayBarWidth = Math.min((d.monthsOfRunway / 24) * 100, 100);
  const runwayBarColor =
    d.monthsOfRunway >= 12
      ? "bg-led-favorable"
      : d.monthsOfRunway >= 6
      ? "bg-led-attention"
      : "bg-led-unfavorable";

  return (
    <section>
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.09em] text-led-slate">
          Cash Runway
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-led-graphite">
          Cash Runway
        </h2>
      </div>

      <div className="rounded-[6px] border border-led-line bg-led-white p-6">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-6 w-3/4 rounded bg-led-line" />
            <div className="h-4 w-full rounded bg-led-line" />
            <div className="h-10 w-full rounded bg-led-line" />
          </div>
        ) : (
          <div className="space-y-5">
            {/* Cash on Hand */}
            <div className="rounded-[6px] border border-led-line bg-led-ivory p-4">
              <p className="text-xs uppercase tracking-wider text-led-slate">
                Cash on Hand
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-led-graphite">
                {fmt(d.cashOnHand)}
              </p>
            </div>

            {/* Monthly Burn / Net Cash Flow */}
            <div className="rounded-[6px] border border-led-line bg-led-ivory p-4">
              <p className="text-xs uppercase tracking-wider text-led-slate">
                Monthly Burn
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-led-unfavorable">
                {fmt(Math.abs(d.netBurnRate))}
              </p>
            </div>

            {/* Months of Runway */}
            <div className="rounded-[6px] border border-led-line bg-led-ivory p-4">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wider text-led-slate">
                  Months of Runway
                </p>
                <p className={`text-2xl font-bold tabular-nums ${runwayColor}`}>
                  {d.monthsOfRunway}
                </p>
              </div>
              <div className="mt-3 h-2 w-full rounded-full bg-led-line">
                <div
                  className={`h-2 rounded-full ${runwayBarColor}`}
                  style={{ width: `${runwayBarWidth}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-led-slate">
                {d.monthsOfRunway >= 12
                  ? "Healthy runway"
                  : d.monthsOfRunway >= 6
                  ? "Moderate - monitor closely"
                  : "Critical - reduce burn rate"}
              </p>
            </div>

            {/* Payroll Risk Indicator */}
            <div className="rounded-[6px] border border-led-line bg-led-ivory p-4">
              <p className="text-xs uppercase tracking-wider text-led-slate">
                Payroll Risk
              </p>
              <div className="mt-2 flex items-center gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-[4px] px-3 py-1 text-xs font-semibold ${riskColor}`}
                >
                  <span className="h-2 w-2 rounded-full bg-current" />
                  {riskLabel}
                </span>
                <p className="text-xs text-led-slate">
                  {rl === "low"
                    ? "Payroll is well-covered by current cash position"
                    : rl === "medium"
                    ? "Payroll may be tight within 2-3 months"
                    : "Payroll at immediate risk - action required"}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
