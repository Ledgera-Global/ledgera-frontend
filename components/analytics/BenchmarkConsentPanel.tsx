"use client";
import BenchmarkConsentHistory from "./BenchmarkConsentHistory";
import { useState } from "react";
import { needsReconsent, standingLine, statusClass, statusLabel } from "@/lib/benchmarkConsentDisplay";
import type { ParticipationConsent } from "@/lib/types/benchmarkConsent";

/**
 * Where the owner decides whether this company's figures join the peer cohorts.
 *
 * The screen states the current standing before it offers the buttons, because
 * the most common question an owner arrives with is "am I in this or not", and
 * answering it below the terms would make them read the terms to find out.
 *
 * Withdrawal is not hidden behind a confirmation dialogue and is not styled as
 * a destructive act. It is the default state of the world, it costs the customer
 * nothing, and dressing it up as deleting records would misrepresent what the
 * button does.
 */
export default function BenchmarkConsentPanel(props: {
  consent: ParticipationConsent;
  companyId: string;
  onChanged: () => void;
}) {
  const consent = props.consent;
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stale = needsReconsent(consent);
  const pillClass = "inline-flex rounded-full border px-3 py-1 text-xs font-medium " + statusClass(consent);
  const grantLabel = consent.participating ? "Re-confirm participation" : "Join the peer cohorts";

  async function submit(action: "granted" | "revoked") {
    setPending(true);
    setError(null);
    try {
      const trimmed = reason.trim();
      const res = await fetch("/api/benchmarks/" + props.companyId + "/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, reason: trimmed.length > 0 ? trimmed : null }),
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as { error?: string; detail?: string } | null;
        setError(payload?.detail ?? payload?.error ?? "The decision was not recorded.");
        return;
      }
      setReason("");
      props.onChanged();
    } catch {
      setError("The decision was not recorded: the request did not reach the server.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="rounded-2xl border border-white/5 bg-surface-900/60 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-medium text-white">Peer benchmarking participation</h2>
          <p className="mt-1 text-sm text-surface-400 leading-5">{standingLine(consent)}</p>
        </div>
        <span className={pillClass}>{statusLabel(consent)}</span>
      </div>

      <p className="mt-4 text-sm text-surface-300 leading-6">{consent.statement}</p>

      {stale ? <StaleNotice /> : null}

      <h3 className="mt-6 text-xs uppercase tracking-wider text-surface-500">What participation means</h3>
      <ul className="mt-2 space-y-2">
        {consent.terms.map((term) => (
          <li key={term.heading} className="rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3">
            <p className="text-sm font-medium text-surface-200">{term.heading}</p>
            <p className="mt-1 text-sm text-surface-400 leading-5">{term.body}</p>
          </li>
        ))}
      </ul>

      <label htmlFor="consent-reason" className="mt-6 block text-xs uppercase tracking-wider text-surface-500">Reason (optional)</label>
      <input id="consent-reason" value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} placeholder="Why are you making this decision? It is stored with the record." className="mt-2 w-full rounded-xl border border-white/10 bg-surface-950 px-3 py-2 text-sm text-surface-200 placeholder:text-surface-600 focus:border-brand-400/40 focus:outline-none" />

      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={() => submit("granted")} disabled={pending} className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-medium text-surface-950 disabled:opacity-50">{grantLabel}</button>
        <button type="button" onClick={() => submit("revoked")} disabled={pending} className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-surface-200 disabled:opacity-50">Withdraw</button>
      </div>

      {error ? <p className="mt-3 text-sm text-red-300 leading-5" role="alert">{error}</p> : null}

      <div className="mt-6 border-t border-white/5 pt-4">
        <h3 className="text-xs uppercase tracking-wider text-surface-500">Decision record</h3>
        <div className="mt-2">
          <BenchmarkConsentHistory history={consent.history} />
        </div>
      </div>
    </section>
  );
}

function StaleNotice() {
  return (
    <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/5 px-4 py-3">
      <p className="text-sm text-amber-200 leading-5">
        These terms have changed since this company joined. Participation continues under the terms it
        agreed to until a new decision is recorded here.
      </p>
    </div>
  );
}
