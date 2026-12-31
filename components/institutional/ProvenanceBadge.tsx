import { StatusPill } from "@/components/lids/StatusPill";
import type { FactEvidenceStatus } from "@/lib/types/institutional";

import {
  evidenceMeaning,
  evidenceTone,
  formatKind,
} from "@/lib/institutionalDisplay";

/**
 * One badge per evidence state, using the fixed five semantic tones.
 *
 * The label is always present, so colour is never the only carrier of meaning,
 * and the distinction between observed, reported, estimated, inferred and
 * unknown is visible in words rather than implied by hue.
 */
export function EvidenceBadge({
  status,
  className = "",
}: {
  status: FactEvidenceStatus;
  className?: string;
}) {
  return (
    <span className={`inline-flex flex-col gap-1 ${className}`.trim()}>
      <StatusPill tone={evidenceTone(status)}>
        {formatKind(status)}
      </StatusPill>
      <span className="text-xs leading-5 text-led-slate">
        {evidenceMeaning(status)}
      </span>
    </span>
  );
}

const LEGEND: FactEvidenceStatus[] = [
  "observed",
  "reported",
  "estimated",
  "inferred",
  "unknown",
];

export function EvidenceLegend() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {LEGEND.map((status) => (
        <li key={status} className="border-t border-led-line pt-3">
          <EvidenceBadge status={status} />
        </li>
      ))}
    </ul>
  );
}
