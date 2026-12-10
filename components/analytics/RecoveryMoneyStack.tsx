import type { RecoveryTotals } from "@/lib/types/valueRecovery";
import { formatDollars, formatPercent } from "@/lib/valueRecoveryDisplay";

/**
 * The four money figures, side by side, never summed.
 *
 * This component exists because the single easiest way to mislead a business
 * owner is to put one number on a page called "value recovered". An estimate,
 * an approval, a claim and a measurement are four different claims about the
 * same work, and adding them produces a figure that describes nothing.
 *
 * So the layout is deliberate: each figure sits in its own column, the column
 * that is evidence is marked as such, and the line underneath says plainly that
 * the columns do not add up.
 */

interface RecoveryMoneyStackProps {
  totals: RecoveryTotals;
  measurementCoverage: number;
}

interface StackColumn {
  label: string;
  amount: number;
  detail: string;
  isEvidence: boolean;
  tone: "muted" | "neutral" | "claim" | "evidence";
}

const TONE_CLASSES: Record<StackColumn["tone"], string> = {
  muted: "border-white/10 bg-white/[0.02]",
  neutral: "border-white/10 bg-surface-900/40",
  claim: "border-amber-400/20 bg-amber-400/[0.05]",
  evidence: "border-emerald-400/25 bg-emerald-400/[0.06]",
};

export default function RecoveryMoneyStack({
  totals,
  measurementCoverage,
}: RecoveryMoneyStackProps) {
  const columns: StackColumn[] = [
    {
      label: "Identified",
      amount: totals.identifiedDollars,
      detail: `${totals.identifiedCount} opportunit${
        totals.identifiedCount === 1 ? "y" : "ies"
      } flagged by the engines. Includes work the owner has since declined.`,
      isEvidence: false,
      tone: "neutral",
    },
    {
      label: "Approved",
      amount: totals.approvedDollars,
      detail: `${totals.approvedCount} accepted and not yet marked done.`,
      isEvidence: false,
      tone: "neutral",
    },
    {
      label: "Claimed",
      amount: totals.implementedClaimedDollars,
      detail: `${totals.implementedCount} implemented ${
        totals.implementedCount === 1 ? "change" : "changes"
      }, valued by the owner. An account of what happened, not evidence.`,
      isEvidence: false,
      tone: "claim",
    },
    {
      label: "Measured",
      amount: totals.measuredDollars,
      detail: `${totals.measuredCount} of ${
        totals.implementedCount
      } implemented changes have a measurement in the books (${formatPercent(
        measurementCoverage
      )} coverage).`,
      isEvidence: true,
      tone: "evidence",
    },
  ];

  return (
    <section className="rounded-[2rem] border border-white/10 bg-surface-900/30 p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Four figures, four different claims
          </h2>
          <p className="mt-1 max-w-3xl text-sm text-surface-400">
            The same opportunities, counted at four stages. Only the last column
            is evidence from company records.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {columns.map((column) => (
          <div
            key={column.label}
            className={`rounded-2xl border p-5 ${TONE_CLASSES[column.tone]}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-surface-400">
                {column.label}
              </span>
              {column.isEvidence && (
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                  Evidence
                </span>
              )}
            </div>
            <div
              className={`mt-3 font-mono text-2xl font-bold ${
                column.isEvidence ? "text-emerald-300" : "text-white"
              }`}
            >
              {formatDollars(column.amount)}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-surface-400">
              {column.detail}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/5 pt-4 text-xs text-surface-500">
        <span>
          Declined by the owner:{" "}
          <span className="font-mono text-surface-300">
            {formatDollars(totals.declinedDollars)}
          </span>{" "}
          across {totals.declinedCount}
        </span>
        <span>
          Claimed but unmeasured:{" "}
          <span className="font-mono text-amber-300">
            {formatDollars(totals.unmeasuredClaimDollars)}
          </span>{" "}
          across {totals.unmeasuredClaimCount}
        </span>
        <span className="text-surface-500">
          These columns are never added together.
        </span>
      </div>
    </section>
  );
}
