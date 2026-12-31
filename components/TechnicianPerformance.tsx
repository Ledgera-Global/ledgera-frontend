"use client";
import { useEffect, useMemo, useState } from "react";

type TechnicianRow = {
  technicianId: string; technicianName: string | null; jobsCount: number; revenue: number;
  profit: number; marginPct: number; revenuePerJob: number; profitPerJob: number;
  avgJobDurationHours: number; efficiencyScore: number;
};
type TechnicianEfficiencyResponse = { windowDays: number; technicians: TechnicianRow[] };
type Props = { companyId: string };

function formatMoney(v: number) { return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v); }
function formatPct(v: number) { return `${v.toFixed(2)}%`; }
function formatJobsPerDay(jobsCount: number, windowDays: number) {
  if (!Number.isFinite(windowDays) || windowDays <= 0) return "N/A";
  const v = jobsCount / windowDays;
  return Number.isFinite(v) ? `${v.toFixed(2)}/day` : "N/A";
}

export default function TechnicianPerformance({ companyId }: Props) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [windowDays, setWindowDays] = useState(30);
  const [rows, setRows] = useState<TechnicianRow[]>([]);

  const url = useMemo(() => `/api/technician-efficiency/${encodeURIComponent(companyId)}`, [companyId]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError(null); setRows([]); setWindowDays(30);
      if (!companyId) { setError("No company selected"); setLoading(false); return; }
      try {
        const res = await fetch(url, { method: "GET", signal: controller.signal, headers: { "content-type": "application/json" }, cache: "no-store" });
        if (!res.ok) throw new Error(`Technician efficiency fetch failed (${res.status})`);
        const json = (await res.json()) as TechnicianEfficiencyResponse;
        if (!cancelled) { setWindowDays(json.windowDays ?? 30); setRows(json.technicians ?? []); }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load technician performance");
      } finally { if (!cancelled) setLoading(false); }
    }
    load();
    return () => { cancelled = true; controller.abort(); };
  }, [url, companyId]);

  const visible = rows.slice(0, 8);

  return (
    <section>
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Technician Performance</p>
        <h3 className="mt-2 text-xl font-semibold text-led-graphite">Revenue & Profit per Tech</h3>
      </div>
      {error ? <div className="rounded-[6px] border border-led-unfavorable/40 bg-led-unfavorable/5 p-4 text-sm text-led-unfavorable">{error}</div> : null}
      <div className="overflow-hidden rounded-[6px] border border-led-line bg-led-white">
        <div className="max-h-[420px] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-led-ivory">
              <tr className="text-xs uppercase tracking-[0.09em] text-led-slate">
                <th className="px-4 py-3">Technician</th>
                <th className="px-4 py-3 text-right">Revenue/Tech</th>
                <th className="px-4 py-3 text-right">Profit/Tech</th>
                <th className="px-4 py-3 text-right">Margin</th>
                <th className="px-4 py-3 text-right">Jobs/day</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-led-line">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={`sk-${i}`}>
                    <td className="px-4 py-3"><div className="h-3 w-28 animate-pulse rounded bg-led-line" /></td>
                    <td className="px-4 py-3 text-right"><div className="ml-auto h-3 w-24 animate-pulse rounded bg-led-line" /></td>
                    <td className="px-4 py-3 text-right"><div className="ml-auto h-3 w-24 animate-pulse rounded bg-led-line" /></td>
                    <td className="px-4 py-3 text-right"><div className="ml-auto h-3 w-16 animate-pulse rounded bg-led-line" /></td>
                    <td className="px-4 py-3 text-right"><div className="ml-auto h-3 w-16 animate-pulse rounded bg-led-line" /></td>
                  </tr>
                ))
              ) : visible.length === 0 ? (
                <tr><td className="px-4 py-6 text-center text-sm text-led-slate" colSpan={5}>No technician data found for this company.</td></tr>
              ) : (
                visible.map((t) => {
                  const name = t.technicianName ?? t.technicianId;
                  return (
                    <tr key={t.technicianId}>
                      <td className="px-4 py-3 font-medium text-led-graphite">{name}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-led-graphite">{formatMoney(t.revenue)}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={`font-semibold tabular-nums ${t.profit >= 0 ? "text-led-favorable" : "text-led-unfavorable"}`}>{formatMoney(t.profit)}</span>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-led-graphite">{formatPct(t.marginPct)}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-led-graphite">{formatJobsPerDay(t.jobsCount, windowDays)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
