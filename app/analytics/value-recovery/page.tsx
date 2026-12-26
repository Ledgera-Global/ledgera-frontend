"use client";
import AppHeader from "@/components/layouts/AppHeader";
import Link from "next/link";
import RecoveryLineTable from "@/components/analytics/RecoveryLineTable";
import RecoveryMoneyStack from "@/components/analytics/RecoveryMoneyStack";
import { useEffect, useState } from "react";
import { LoadingSkeleton } from "@/components/layouts/LoadingSkeleton";
import { useAuth } from "@/lib/auth-context";
import type { ValueRecoveryReport } from "@/lib/types/valueRecovery";
import { formatDollars, formatPercent, measurementVerdict } from "@/lib/valueRecoveryDisplay";

/**
 * Value Recovery Ledger.
 *
 * The page an owner reads to find out whether the money Ledgera said it found
 * actually arrived. It is built around a deliberate refusal: it will not show a
 * single "recovered" total, because four different things are being claimed
 * about the same work and only one of them is evidence.
 *
 * There is no bundled fixture here, unlike the other analytics screens. Every
 * number on this page is an assertion about what a business earned, so a demo
 * dataset would be a fabricated financial claim. If the report cannot be
 * loaded, the page says so and shows nothing.
 */
export default function ValueRecoveryPage() {
  const { user, loading: authLoading } = useAuth();
  const companyId = user?.companyId ?? null;

  type LedgerRead =
    | { companyId: string; ok: true; report: ValueRecoveryReport }
    | { companyId: string; ok: false; message: string };

  const [ledgerRead, setLedgerRead] = useState<LedgerRead | null>(null);

  useEffect(() => {
    // Wait for the session: the ledger needs this account's company, and
    // asking before it resolves would fetch the wrong tenant or 401.
    if (authLoading || companyId === null) return;

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(`/api/value-recovery/${companyId}`, {
          headers: { Accept: "application/json" },
        });
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as { error?: string } | null;
          throw new Error(body?.error ?? `Request failed (${res.status})`);
        }
        const data = (await res.json()) as ValueRecoveryReport;
        if (!cancelled) setLedgerRead({ companyId, ok: true, report: data });
      } catch (err) {
        if (!cancelled) {
          setLedgerRead({
            companyId,
            ok: false,
            message:
              err instanceof Error
                ? err.message
                : "The value recovery ledger could not be loaded.",
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authLoading, companyId]);

  // Every read carries the company it was fetched for. Deriving the three
  // display values from that stamp means a signed-out session, or a company the
  // session just switched to, shows nothing rather than another company's
  // ledger, and nothing is written during the effect itself.
  const current = ledgerRead !== null && ledgerRead.companyId === companyId ? ledgerRead : null;
  const report = current?.ok === true ? current.report : null;
  const error = current?.ok === false ? current.message : null;
  const loading = companyId !== null && current === null;

  return (
    <div className="min-h-screen bg-surface-950 text-surface-100">
      <AppHeader currentHref="/analytics/value-recovery" transparent />

      <div className="pt-24 pb-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="mb-3 text-3xl font-semibold text-white">
                Value Recovery Ledger
              </h1>
              <p className="max-w-2xl text-base text-surface-300">
                Every opportunity Ledgera identified, and how much of it the books
                actually confirmed. The ledger separates what was estimated, what the
                owner claimed, and what was measured.
              </p>
            </div>
            {report && (
              <div className="text-right text-sm text-surface-400">
                Reporting on {report.lines.length}{" "}
                {report.lines.length === 1 ? "opportunity" : "opportunities"}
                <div className="mt-1">
                  Generated{" "}
                  {new Date(report.generatedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
              </div>
            )}
          </div>

          {loading || authLoading ? (
            <LoadingSkeleton count={3} />
          ) : !companyId ? (
            <div className="rounded-2xl border border-white/10 bg-surface-900/40 p-8">
              <h2 className="text-lg font-semibold text-white">Sign in to view your ledger</h2>
              <p className="mt-2 max-w-2xl text-sm text-surface-300">
                This ledger reports what your own books confirmed, so it is only
                shown to the account it belongs to.
              </p>
              <Link
                href="/login"
                className="mt-5 inline-flex rounded-full border border-brand-400/40 bg-brand-500/10 px-5 py-2 text-sm font-semibold text-brand-200 transition-colors hover:bg-brand-500/20"
              >
                Sign in
              </Link>
            </div>
          ) : error || !report ? (
            <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.05] p-8">
              <h2 className="text-lg font-semibold text-white">
                The ledger could not be loaded
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-surface-300">
                {error ?? "No report was returned."}
              </p>
              <p className="mt-4 max-w-2xl text-sm text-surface-400">
                No figures are shown rather than estimated ones. A recovery ledger
                that guessed would be worse than one that is missing.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              <VerdictPanel report={report} />

              <RecoveryMoneyStack
                totals={report.totals}
                measurementCoverage={report.measurementCoverage}
              />

              <RecoveryLineTable lines={report.lines} />

              {report.caveats.length > 0 && <CaveatList caveats={report.caveats} />}
            </div>
          )}
        </div>
      </div>

      <footer className="border-t border-white/5 bg-surface-950/70">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 lg:flex-row lg:px-10">
          <span className="text-sm text-surface-400">
            &copy; {new Date().getFullYear()} Ledgera Global Inc.
          </span>
          <Link
            href="/analytics"
            className="text-sm text-surface-400 transition-colors hover:text-white"
          >
            Analytics
          </Link>
        </div>
      </footer>
    </div>
  );
}

function VerdictPanel({ report }: { report: ValueRecoveryReport }) {
  const verdict = measurementVerdict(report.measurementRate, report.measurementCoverage);

  return (
    <section className="rounded-[2rem] border border-brand-400/20 bg-gradient-to-br from-brand-500/[0.08] to-white/[0.02] p-8">
      <div
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold ${verdict.className}`}
      >
        {verdict.label}
      </div>

      <p className="mt-5 max-w-3xl text-lg leading-relaxed text-surface-200">
        {report.totals.measuredCount === 0
          ? `Nothing has been measured yet. The books have confirmed none of the ${formatDollars(report.totals.implementedClaimedDollars)} claimed across ${report.totals.implementedCount} implemented changes.`
          : `The books confirmed ${formatDollars(report.totals.measuredDollars)} of the ${formatDollars(report.totals.implementedClaimedDollars)} claimed on implemented work, across ${report.totals.measuredCount} of ${report.totals.implementedCount} changes.`}
      </p>

      <p className="mt-3 max-w-3xl text-sm text-surface-400">{verdict.detail}</p>

      <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/5 pt-4 text-xs text-surface-500">
        <span>
          Measurement coverage:{" "}
          <span className="font-mono text-surface-300">
            {formatPercent(report.measurementCoverage)}
          </span>
        </span>
        <span>
          Identified:{" "}
          <span className="font-mono text-surface-300">
            {formatDollars(report.totals.identifiedDollars)}
          </span>
        </span>
        <span>
          Declined:{" "}
          <span className="font-mono text-surface-300">
            {formatDollars(report.totals.declinedDollars)}
          </span>
        </span>
      </div>
    </section>
  );
}

function CaveatList({ caveats }: { caveats: string[] }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-surface-900/40 p-6">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-surface-400">
        What this ledger does not say
      </h2>
      <ul className="space-y-2">
        {caveats.map((caveat) => (
          <li key={caveat} className="flex items-start gap-2 text-sm text-surface-300">
            <span className="mt-1.5 inline-flex h-1.5 w-1.5 shrink-0 rounded-full bg-brand-400" />
            <span>{caveat}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
