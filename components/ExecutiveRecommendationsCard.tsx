"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchJson } from "@/lib/api/client";

// ─── AI CFO Agents ──────────────────────────────────────────────────────
// Renders real agent signals from the backend (finance/labor/margin agents)
// with approve / decline / implement actions. No hardcoded recommendations —
// empty state renders the "AI watching your business" message.


type AgentName = "finance" | "margin" | "labor" | "growth" | "capital";
type AgentCategory = "revenue" | "cost" | "efficiency" | "risk";
type AgentStatus = "suggested" | "approved" | "declined" | "implemented";

type AgentSignal = {
  id: string;
  signalKey: string;
  agent: AgentName;
  category: AgentCategory;
  title: string;
  detail: string;
  action: string;
  estimatedImpact: number;
  status: AgentStatus;
  realizedImpact: number;
  createdAt: string;
  updatedAt: string;
};

type AgentSignalsData = {
  companyId: string;
  generatedAt: string;
  signals: AgentSignal[];
  summary: {
    totalOpen: number;
    totalApproved: number;
    totalImplemented: number;
    totalEstimatedImpact: number;
    totalRealizedImpact: number;
  };
};

const EMPTY: AgentSignalsData = {
  companyId: "companyA",
  generatedAt: new Date().toISOString(),
  signals: [],
  summary: {
    totalOpen: 0,
    totalApproved: 0,
    totalImplemented: 0,
    totalEstimatedImpact: 0,
    totalRealizedImpact: 0,
  },
};

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

const AGENT_LABEL: Record<AgentName, string> = {
  finance: "Finance Agent",
  margin: "Margin Agent",
  labor: "Labor Agent",
  growth: "Growth Agent",
  capital: "Capital Agent",
};

const AGENT_COLOR: Record<AgentName, string> = {
  finance: "bg-led-attention/10 text-led-attention border-led-attention/20",
  margin: "bg-led-forest/10 text-led-forest border-led-forest/20",
  labor: "bg-led-info/10 text-led-info border-led-info/20",
  growth: "bg-led-bronze/10 text-led-bronze border-led-bronze/20",
  capital: "bg-led-favorable/10 text-led-favorable border-led-favorable/20",
};

const STATUS_STYLE: Record<AgentStatus, string> = {
  suggested: "bg-led-ivory text-led-slate border-led-line",
  approved: "bg-led-favorable/10 text-led-favorable border-led-favorable/20",
  declined: "bg-led-ivory text-led-unverified border-led-line",
  implemented: "bg-led-forest/10 text-led-forest border-led-forest/20",
};

function agentIcon(agent: AgentName) {
  switch (agent) {
    case "finance":
      return (
        <svg className="h-5 w-5 text-led-attention" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case "margin":
      return (
        <svg className="h-5 w-5 text-led-forest" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      );
    case "labor":
      return (
        <svg className="h-5 w-5 text-led-info" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      );
    case "growth":
      return (
        <svg className="h-5 w-5 text-led-bronze" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      );
    case "capital":
      return (
        <svg className="h-5 w-5 text-led-favorable" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m-6 4h6m-6 4h6M5 21h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      );
  }
}

type Props = { companyId: string };

export default function ExecutiveRecommendationsCard({ companyId }: Props) {
  const [data, setData] = useState<AgentSignalsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [actingOn, setActingOn] = useState<string | null>(null);

  const url = useMemo(
    () => `/api/agents/${encodeURIComponent(companyId)}/signals`,
    [companyId]
  );

  const load = useCallback(async () => {
    setLoading(true);
    const result = await fetchJson<AgentSignalsData>(url, EMPTY);
    setData(result);
    setLoading(false);
  }, [url]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const result = await fetchJson<AgentSignalsData>(url, EMPTY);
      if (!cancelled) {
        setData(result);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [url]);

  async function setStatus(signalId: string, status: AgentStatus) {
    setActingOn(signalId);
    try {
      await fetch(
        `/api/agents/${encodeURIComponent(companyId)}/signals/${signalId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );
      await load();
    } catch {
      // Non-fatal: refresh will show backend truth.
    } finally {
      setActingOn(null);
    }
  }

  async function implementWithImpact(signalId: string, estimatedImpact: number) {
    setActingOn(signalId);
    try {
      await fetch(
        `/api/agents/${encodeURIComponent(companyId)}/signals/${signalId}/implement`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ realizedImpact: estimatedImpact }),
        }
      );
      await load();
    } catch {
      // Non-fatal
    } finally {
      setActingOn(null);
    }
  }

  const d = data ?? EMPTY;
  const openSignals = d.signals.filter(
    (s) => s.status === "suggested" || s.status === "approved"
  );

  return (
    <section>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.09em] text-led-slate">AI CFO Agents</p>
          <h2 className="mt-2 text-2xl font-semibold text-led-graphite">Agent Recommendations</h2>
        </div>
        <div className="rounded-[6px] border border-led-line bg-led-white px-4 py-2 text-right">
          <p className="text-xs text-led-slate">Estimated recoverable</p>
          <p className="text-lg font-bold tabular-nums text-led-favorable">{fmt(d.summary.totalEstimatedImpact)}</p>
          <p className="text-[10px] text-led-unverified">
            {d.summary.totalImplemented} implemented · {fmt(d.summary.totalRealizedImpact)} realized
          </p>
        </div>
      </div>

      <div className="rounded-[6px] border border-led-line bg-led-white p-6">
        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-6 w-3/4 rounded bg-led-line" />
            <div className="h-24 w-full rounded bg-led-line" />
            <div className="h-24 w-full rounded bg-led-line" />
          </div>
        ) : openSignals.length === 0 ? (
          <div className="rounded-[6px] border border-led-line bg-led-ivory p-8 text-center">
            <p className="text-sm text-led-slate">
              No active signals right now. The Finance, Margin, and Labor agents are continuously
              watching your data — new recommendations appear here as they surface.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {openSignals
              .slice()
              .sort((a, b) => b.estimatedImpact - a.estimatedImpact)
              .map((signal) => (
                <div
                  key={signal.id}
                  className="rounded-[6px] border border-led-line bg-led-ivory p-4 transition hover:border-led-capital"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] border border-led-line bg-led-white">
                      {agentIcon(signal.agent)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 text-xs font-semibold ${AGENT_COLOR[signal.agent]}`}
                        >
                          {AGENT_LABEL[signal.agent]}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[signal.status]}`}
                        >
                          {signal.status}
                        </span>
                        <h3 className="text-sm font-semibold text-led-graphite">{signal.title}</h3>
                      </div>
                      <p className="mt-1.5 text-sm leading-6 text-led-slate">{signal.detail}</p>
                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-1 rounded-[4px] border border-led-line bg-led-white px-3 py-1 text-xs text-led-slate">
                          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                          </svg>
                          {signal.action}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-[4px] bg-led-favorable/10 px-3 py-1 text-xs font-semibold tabular-nums text-led-favorable">
                          +{fmt(signal.estimatedImpact)} impact
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {signal.status === "suggested" && (
                          <button
                            type="button"
                            disabled={actingOn === signal.id}
                            onClick={() => setStatus(signal.id, "approved")}
                            className="rounded-[4px] bg-led-capital px-3 py-1 text-xs font-semibold text-led-white transition hover:bg-led-forest disabled:opacity-50"
                          >
                            {actingOn === signal.id ? "Working…" : "Approve"}
                          </button>
                        )}
                        {signal.status === "approved" && (
                          <button
                            type="button"
                            disabled={actingOn === signal.id}
                            onClick={() => implementWithImpact(signal.id, signal.estimatedImpact)}
                            className="rounded-[4px] bg-led-forest px-3 py-1 text-xs font-semibold text-led-white transition hover:bg-led-deep disabled:opacity-50"
                          >
                            {actingOn === signal.id ? "Working…" : "Mark Implemented"}
                          </button>
                        )}
                        {(signal.status === "suggested" || signal.status === "approved") && (
                          <button
                            type="button"
                            disabled={actingOn === signal.id}
                            onClick={() => setStatus(signal.id, "declined")}
                            className="rounded-[4px] border border-led-line bg-led-white px-3 py-1 text-xs font-medium text-led-slate transition hover:border-led-capital hover:text-led-capital disabled:opacity-50"
                          >
                            Decline
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </section>
  );
}
