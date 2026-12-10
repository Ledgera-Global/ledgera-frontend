"use client";
import type { ConsentHistoryEntry } from "@/lib/types/benchmarkConsent";

import {
  actionClass,
  actionLabel,
  actorLabel,
  EMPTY_HISTORY_NOTE,
  formatConsentDate,
  newestFirst,
} from "@/lib/benchmarkConsentDisplay";

/**
 * The record of every decision, newest first.
 *
 * Nothing is filtered out of this list. A company that withdrew and rejoined is
 * shown as exactly that, because a customer checking what we did with their
 * figures needs the sequence rather than the current answer, and a support
 * person answering the same question needs it in one screen.
 */
export default function BenchmarkConsentHistory(props: {
  history: readonly ConsentHistoryEntry[];
}) {
  const history = props.history;

  if (history.length === 0) {
    return <p className="text-sm text-surface-400 leading-relaxed">{EMPTY_HISTORY_NOTE}</p>;
  }

  const rows = newestFirst(history);

  return (
    <ul className="divide-y divide-white/5">
      {rows.map((entry, index) => {
        const badgeClass =
          "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap " +
          actionClass(entry.action);

        return (
          <li key={entry.createdAt + "-" + entry.action + "-" + index} className="py-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className={badgeClass}>{actionLabel(entry.action)}</span>
              <span className="text-sm text-surface-300">{formatConsentDate(entry.createdAt)}</span>
              <span className="text-xs text-surface-500">terms {entry.policyVersion}</span>
              <span className="text-xs text-surface-500">recorded by {actorLabel(entry)}</span>
            </div>
            {entry.reason ? (
              <p className="mt-1 text-sm text-surface-400 leading-5 break-words">
                Reason: {entry.reason}
              </p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
