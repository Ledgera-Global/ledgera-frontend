import type { StatusTone } from "@/components/lids/StatusPill";

import type {
  AuthorityClass,
  EconomicFact,
  FactEvidenceStatus,
  FactUnit,
  ObservationEvidence,
  RelationshipKind,
} from "@/lib/types/institutional";

const USD = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const NUMBER = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatAmount(amount: number | null, unit: FactUnit): string {
  if (amount === null) return "Not measured";
  return unit === "usd" ? USD.format(amount) : NUMBER.format(amount);
}

export function formatRatio(ratio: number): string {
  return `${Math.round(ratio * 100)}%`;
}

export function formatConfidence(confidence: number | null): string {
  if (confidence === null) return "Not stated";
  return `${Math.round(confidence * 100)}%`;
}

export function formatKind(kind: string): string {
  return kind.replaceAll("_", " ");
}

/**
 * Evidence state for a fact.
 *
 * Legacy facts carry no provenance object, so the backend's own derivation
 * applies: a measured fact is `calculated`, an unmeasured one is `unknown`.
 * This never promotes an unmeasured fact into a published claim.
 */
export function evidenceStatusOf(fact: EconomicFact): FactEvidenceStatus {
  if (fact.provenance) return fact.provenance.status;
  return fact.basis === "measured" ? "calculated" : "unknown";
}

export function evidenceTone(status: FactEvidenceStatus): StatusTone {
  if (status === "observed") return "favorable";
  if (status === "reported") return "info";
  if (status === "estimated" || status === "inferred") return "attention";
  if (status === "calculated") return "info";
  return "unverified";
}

export function evidenceMeaning(status: FactEvidenceStatus): string {
  const meanings: Record<FactEvidenceStatus, string> = {
    observed: "Read directly from a connected system of record.",
    reported: "Stated by a customer or operator rather than read from a system.",
    estimated: "Modelled from an explicit assumption. Not a measured result.",
    inferred: "Derived by a rule from other records. Not a direct observation.",
    calculated: "Computed from the facts in this read model.",
    unknown: "No evidence was supplied, so no amount is published.",
    not_applicable: "This fact does not apply to the company being read.",
  };
  return meanings[status];
}

export function claimTone(status: "published" | "refused"): StatusTone {
  return status === "published" ? "favorable" : "attention";
}

export function reconstructionTone(
  verified: boolean,
  failure: string | null
): StatusTone {
  if (verified) return "favorable";
  return failure ? "unfavorable" : "unverified";
}

export function relationshipTone(
  state: "active" | "ended" | "unknown"
): StatusTone {
  if (state === "active") return "favorable";
  if (state === "ended") return "unverified";
  return "attention";
}

export function severityTone(severity: "info" | "watch" | "high"): StatusTone {
  if (severity === "high") return "unfavorable";
  if (severity === "watch") return "attention";
  return "info";
}

export function authorityLabel(authority: AuthorityClass): string {
  return authority.charAt(0).toUpperCase() + authority.slice(1);
}

export function relationshipLabel(kind: RelationshipKind): string {
  return kind.replaceAll("_", " ");
}

export function evidenceKey(evidence: ObservationEvidence): string {
  return `${evidence.relationshipId}:${evidence.versionId}`;
}

export function shortHash(hash: string | null): string {
  if (!hash) return "No hash yet";
  if (hash.length <= 16) return hash;
  return `${hash.slice(0, 8)}…${hash.slice(-8)}`;
}
