"use client";
import { useEffect, useMemo, useState } from "react";

type CashFlowResponse = {
  cashIn: number;
  cashOut: number;
  realCashFlow: number;
};

type LeakageScoreResponse = {
  score: number;
  signal: string;
  totalLeakage: number;
  breakdown: {
    uncollectedRevenue: number;
    underpricedServices: number;
    laborInefficiency: number;
  };
};

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function LossSpotlight({
  companyId,
  companyLabel,
  lossThresholdDollars = 10000,
  countdownSeconds = 60,
}: {
  companyId: string;
  companyLabel?: string;
  lossThresholdDollars?: number;
  countdownSeconds?: number;
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cashFlow, setCashFlow] = useState<CashFlowResponse | null>(null);
  const [leakage, setLeakage] = useState<LeakageScoreResponse | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(countdownSeconds);

  const netLossDollars = useMemo(() => {
    const n = cashFlow?.realCashFlow ?? 0;
    return n < 0 ? Math.abs(n) : 0;
  }, [cashFlow]);

  const isLossOverThreshold = (cashFlow?.realCashFlow ?? 0) <= -Math.abs(lossThresholdDollars);

  // The spotlight is on once the numbers have arrived and the loss clears the
  // threshold. Both are known during render, so this is derived rather than
  // stored: nothing needs to write it from an effect on mount.
  const triggered = !loading && isLossOverThreshold;

  useEffect(() => {
    let cancelled = false;

    async function fetchJsonWithTimeout(url: string) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2500);
      try {
        const res = await fetch(url, { signal: controller.signal, cache: "no-store" });
        const text = await res.text();
        let parsed: unknown = undefined;
        if (text) { try { parsed = JSON.parse(text); } catch { /* ignore */ } }
        return { ok: res.ok, json: parsed };
      } finally { clearTimeout(timeout); }
    }

    async function load() {
      setLoading(true);
      setError(null);
      setCashFlow(null);
      setLeakage(null);

      if (!companyId) { setError("No company selected"); setLoading(false); return; }

      try {
        const [cashResult, leakageResult] = await Promise.allSettled([
          fetchJsonWithTimeout(`/api/cash-flow/${encodeURIComponent(companyId)}`),
          fetchJsonWithTimeout(`/api/leakage-score/${encodeURIComponent(companyId)}`),
        ]);

        if (cancelled) return;

        const cashOk = cashResult.status === "fulfilled" && cashResult.value.ok && cashResult.value.json;
        if (cashOk) setCashFlow(cashResult.value.json as CashFlowResponse);
        else setError("Couldn't load cash-flow data.");

        const leakageOk = leakageResult.status === "fulfilled" && leakageResult.value.ok && leakageResult.value.json;
        if (leakageOk) setLeakage(leakageResult.value.json as LeakageScoreResponse);
      } catch {
        if (!cancelled) setError("Failed to load loss spotlight");
      } finally { if (!cancelled) setLoading(false); }
    }

    load();
    return () => { cancelled = true; };
  }, [companyId]);

  useEffect(() => {
    if (!triggered) return;
    const startAt = Date.now();
    const tick = () => {
      setSecondsLeft(
        Math.max(0, countdownSeconds - Math.floor((Date.now() - startAt) / 1000))
      );
    };
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [triggered, countdownSeconds]);

  if (loading) return (
    <div className="rounded-[6px] border border-led-line bg-led-white p-6">
      <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Contractor Spotlight</p>
      <p className="mt-2 text-sm text-led-slate">Analyzing loss signals&hellip;</p>
    </div>
  );

  if (error) return (
    <div className="rounded-[6px] border border-led-unfavorable/40 bg-led-unfavorable/5 p-6">
      <p className="text-xs uppercase tracking-[0.09em] text-led-unfavorable">Contractor Spotlight</p>
      <p className="mt-2 text-sm text-led-unfavorable">{error}</p>
    </div>
  );

  if (!isLossOverThreshold) return (
    <div className="rounded-[6px] border border-led-line bg-led-white p-6">
      <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Contractor Spotlight</p>
      <h3 className="mt-2 text-lg font-semibold text-led-graphite">No &ge; {formatMoney(lossThresholdDollars)} loss detected</h3>
      <p className="mt-2 text-sm text-led-slate">Net cash flow: {cashFlow ? formatMoney(cashFlow.realCashFlow) : "N/A"}</p>
    </div>
  );

  const showDetail = triggered && secondsLeft === 0;

  return (
    <div className="rounded-[6px] border border-led-line bg-led-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Contractor Spotlight</p>
          <h3 className="mt-2 text-lg font-semibold text-led-graphite">{companyLabel ?? "Selected Company"} is losing {formatMoney(netLossDollars)}+</h3>
          <p className="mt-1 text-sm text-led-slate">Detected loss signals from cash-flow + leakage model.</p>
        </div>
        <div className="rounded-[6px] border border-led-line bg-led-ivory px-4 py-2">
          <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Countdown</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-led-unfavorable">{showDetail ? "Now" : `${secondsLeft}s`}</p>
        </div>
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        <div className="rounded-[6px] border border-led-line bg-led-ivory p-4">
          <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Uncollected revenue</p>
          <p className="mt-2 text-xl font-semibold tabular-nums text-led-graphite">{leakage ? formatMoney(leakage.breakdown.uncollectedRevenue) : "N/A"}</p>
          <p className="mt-1 text-sm text-led-slate">{showDetail ? "Collections lag" : "Loading details…"}</p>
        </div>
        <div className="rounded-[6px] border border-led-line bg-led-ivory p-4">
          <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Underpriced services</p>
          <p className="mt-2 text-xl font-semibold tabular-nums text-led-graphite">{leakage ? formatMoney(leakage.breakdown.underpricedServices) : "N/A"}</p>
          <p className="mt-1 text-sm text-led-slate">{showDetail ? "Margin leakage" : "Loading details…"}</p>
        </div>
        <div className="rounded-[6px] border border-led-line bg-led-ivory p-4">
          <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Labor inefficiency</p>
          <p className="mt-2 text-xl font-semibold tabular-nums text-led-graphite">{leakage ? formatMoney(leakage.breakdown.laborInefficiency) : "N/A"}</p>
          <p className="mt-1 text-sm text-led-slate">{showDetail ? "Negative profit jobs" : "Loading details…"}</p>
        </div>
      </div>
      <div className="mt-5 rounded-[6px] border border-led-line bg-led-ivory p-4">
        <p className="text-sm text-led-graphite">
          Leakage model signal: <span className="font-semibold text-led-graphite">{leakage?.signal ?? "N/A"}</span>
          {leakage ? ` (score ${leakage.score})` : ""}
        </p>
        <div className="mt-3 h-px w-full bg-led-line" />
        <p className="mt-3 text-sm leading-6 text-led-slate">
          {showDetail
            ? "In under a minute, hand your contractor these three levers: collections, pricing, and labor efficiency - then route each lever into a recovery action."
            : "Preparing the contractor handoff… details will appear when the countdown finishes."}
        </p>
      </div>
    </div>
  );
}
