import type { RecoveryLine } from "@/lib/types/valueRecovery";

import {
  STAGE_CLASSES,
  STAGE_LABEL,
  bucketLabel,
  formatDollars,
  formatNullableDollars,
} from "@/lib/valueRecoveryDisplay";

/**
 * Per-opportunity lines, one row per signal.
 *
 * Each row shows the estimate, the claim and the measurement in separate
 * columns. A dash in the measured column is the important case: it means nobody
 * has checked, which is a different statement from "it was worth nothing".
 * Variance is measured minus claimed, and blank when there is nothing to
 * subtract.
 */

interface RecoveryLineTableProps {
  lines: RecoveryLine[];
}

const MAX_ROWS = 25;

export default function RecoveryLineTable({ lines }: RecoveryLineTableProps) {
  const shown = lines.slice(0, MAX_ROWS);
  const hidden = lines.length - shown.length;

  return (
    <section className="rounded-2xl border border-white/10 bg-surface-900/40">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/5 p-6">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Every opportunity, in order of size
          </h2>
          <p className="mt-1 text-sm text-surface-400">
            What the engines estimated, what the owner claimed, and what the books
            measured. A dash means unmeasured, not zero.
          </p>
        </div>
        <span className="text-xs text-surface-500">
          {lines.length} {lines.length === 1 ? "line" : "lines"}
        </span>
      </div>

      {lines.length === 0 ? (
        <p className="p-6 text-sm text-surface-400">
          No opportunities have been identified for this company yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-surface-500">
                <th className="px-6 py-3 font-semibold">Opportunity</th>
                <th className="px-3 py-3 font-semibold">Stage</th>
                <th className="px-3 py-3 text-right font-semibold">Identified</th>
                <th className="px-3 py-3 text-right font-semibold">Claimed</th>
                <th className="px-3 py-3 text-right font-semibold">Measured</th>
                <th className="px-6 py-3 text-right font-semibold">Variance</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((line) => (
                <tr key={line.signalId} className="border-t border-white/5 align-top">
                  <td className="max-w-[20rem] px-6 py-4">
                    <div className="font-medium text-white">{line.title}</div>
                    <div className="mt-1 text-xs text-surface-500">
                      {bucketLabel(line.agent)} · {bucketLabel(line.category)}
                    </div>
                  </td>
                  <td className="px-3 py-4">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${STAGE_CLASSES[line.stage]}`}
                    >
                      {STAGE_LABEL[line.stage]}
                    </span>
                  </td>
                  <td className="px-3 py-4 text-right font-mono text-surface-200">
                    {formatDollars(line.estimatedImpact)}
                  </td>
                  <td className="px-3 py-4 text-right font-mono text-surface-200">
                    {formatDollars(line.claimedImpact)}
                  </td>
                  <td
                    className={`px-3 py-4 text-right font-mono ${
                      line.measuredImpact === null
                        ? "text-surface-600"
                        : "text-emerald-300"
                    }`}
                  >
                    {formatNullableDollars(line.measuredImpact)}
                  </td>
                  <td
                    className={`px-6 py-4 text-right font-mono ${
                      line.claimVariance === null
                        ? "text-surface-600"
                        : line.claimVariance < 0
                          ? "text-amber-300"
                          : "text-emerald-300"
                    }`}
                  >
                    {line.claimVariance === null
                      ? "—"
                      : formatDollars(line.claimVariance)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {hidden > 0 && (
        <p className="border-t border-white/5 px-6 py-4 text-xs text-surface-500">
          {hidden} more {hidden === 1 ? "line is" : "lines are"} not shown here. Every
          figure above comes from the same ledger; the cut is display only.
        </p>
      )}
    </section>
  );
}
