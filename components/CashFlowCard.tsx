"use client";
import { useEffect, useState } from "react";

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function CashFlowCard({ companyId, companyLabel }: { companyId: string; companyLabel?: string }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{ cashIn: number; cashOut: number; realCashFlow: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      setData(null);

      try {
        const res = await fetch(`/api/cash-flow/${encodeURIComponent(companyId)}`, {
          method: "GET",
          signal: controller.signal,
          headers: { "content-type": "application/json" },
          cache: "no-store",
        });

        if (!res.ok) {
          const text = await res.text().catch(() => "");
          throw new Error(`Cash flow fetch failed (${res.status}) ${text}`.trim());
        }

        const json = (await res.json()) as { cashIn: number; cashOut: number; realCashFlow: number };

        if (!cancelled) setData(json);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load cash flow");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [companyId]);

  const netIsNegative = (data?.realCashFlow ?? 0) < 0;

  return (
    <div className="rounded-[6px] border border-led-line bg-led-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Cash Flow</p>
          <h3 className="mt-2 text-lg font-semibold text-led-graphite">
            {companyLabel ?? "Selected Company"}
          </h3>
          <p className="mt-1 text-sm text-led-slate">Collections vs cash out (MVP)</p>
        </div>

        <div className="rounded-[6px] border border-led-line bg-led-ivory px-4 py-2">
          <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Real Cash Flow</p>
          <p
            className={[
              "mt-1 text-2xl font-semibold tabular-nums",
              netIsNegative ? "text-led-unfavorable" : "text-led-favorable",
            ].join(" ")}
          >
            {loading ? "N/A" : data ? formatMoney(data.realCashFlow) : "N/A"}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <div className="rounded-[6px] border border-led-line bg-led-ivory p-4">
          <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Cash In</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-led-graphite">
            {loading ? "N/A" : data ? formatMoney(data.cashIn) : "N/A"}
          </p>
          <p className="mt-1 text-sm text-led-slate">Recovered payments</p>
        </div>

        <div className="rounded-[6px] border border-led-line bg-led-ivory p-4">
          <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Cash Out</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-led-graphite">
            {loading ? "N/A" : data ? formatMoney(data.cashOut) : "N/A"}
          </p>
          <p className="mt-1 text-sm text-led-slate">Payroll + job + QB non-payroll</p>
        </div>
      </div>

      {error ? (
        <div className="mt-4 rounded-[6px] border border-led-unfavorable/40 bg-led-unfavorable/5 p-4 text-sm text-led-unfavorable">
          <p className="font-semibold">Couldn&rsquo;t load cash flow</p>
          <p className="mt-1 break-words">{error}</p>
        </div>
      ) : null}
    </div>
  );
}
