"use client";
import { useEffect, useMemo, useState } from "react";

type DashboardMetrics = {
  windowDays: number;
  totalRevenue: number;
  totalProfit: number;
  avgMarginPct: number;
  moneyLeakedThisWeek: number;
};

type DashboardKpisProps = { companyId: string };

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function formatPct(value: number) { return `${value.toFixed(2)}%`; }

export default function DashboardKpis({ companyId }: DashboardKpisProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DashboardMetrics | null>(null);

  const url = useMemo(() => `/api/dashboard-metrics/${encodeURIComponent(companyId)}`, [companyId]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError(null); setData(null);
      if (!companyId) { setError("No company selected"); setLoading(false); return; }
      try {
        const res = await fetch(url, { method: "GET", signal: controller.signal, headers: { "content-type": "application/json" }, cache: "no-store" });
        if (!res.ok) throw new Error(`Failed to load dashboard metrics (${res.status})`);
        const json = (await res.json()) as DashboardMetrics;
        if (!cancelled) setData(json);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load dashboard metrics");
      } finally { if (!cancelled) setLoading(false); }
    }
    load();
    return () => { cancelled = true; controller.abort(); };
  }, [url, companyId]);

  const marginIsGood = (data?.avgMarginPct ?? 0) >= 25;

  return (
    <section>
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Dashboard</p>
        <h2 className="mt-2 text-2xl font-semibold text-led-graphite">Your Money-Maker</h2>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[6px] border border-led-line bg-led-white p-5">
          <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Total Revenue</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-led-graphite">{loading || !data ? "N/A" : formatMoney(data.totalRevenue)}</p>
        </div>
        <div className="rounded-[6px] border border-led-line bg-led-white p-5">
          <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Total Profit</p>
          <p className={`mt-2 text-2xl font-semibold tabular-nums ${!data ? "text-led-graphite" : data.totalProfit < 0 ? "text-led-unfavorable" : "text-led-favorable"}`}>
            {loading || !data ? "N/A" : formatMoney(data.totalProfit)}
          </p>
        </div>
        <div className="rounded-[6px] border border-led-line bg-led-white p-5">
          <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Avg Margin</p>
          <p className={`mt-2 text-2xl font-semibold tabular-nums ${!data ? "text-led-graphite" : marginIsGood ? "text-led-favorable" : "text-led-attention"}`}>
            {loading || !data ? "N/A" : formatPct(data.avgMarginPct)}
          </p>
        </div>
        <div className="rounded-[6px] border border-led-line bg-led-white p-5">
          <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Money Leaked This Week</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-led-unfavorable">{loading || !data ? "N/A" : formatMoney(data.moneyLeakedThisWeek)}</p>
          <p className="mt-1 text-sm text-led-slate">Estimated from low-profit job patterns.</p>
        </div>
      </div>
      {error ? <div className="mt-4 rounded-[6px] border border-led-unfavorable/30 bg-led-unfavorable/5 p-4 text-sm text-led-unfavorable">{error}</div> : null}
    </section>
  );
}
