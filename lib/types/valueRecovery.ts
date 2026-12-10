/**
 * Wire types for the Value Recovery Ledger.
 *
 * These mirror `ledgera-backend/src/services/valueRecovery/valueRecoveryTypes.ts`
 * exactly. They exist so the page can render without re-deriving a figure: every
 * number below arrives computed, and the UI's only job is to lay it out and say
 * what it does and does not mean.
 *
 * The important property, which the whole module exists to enforce: there are
 * four money figures and they are never summed together. Identified is what the
 * engines flagged, approved is what the owner said yes to, claimed is what the
 * owner reported afterwards, and measured is what the books actually showed.
 * Only the last one is evidence.
 */

export type RecoveryStage = "suggested" | "approved" | "declined" | "implemented";

export interface RecoveryLine {
  signalId: string;
  signalKey: string;
  agent: string;
  category: string;
  title: string;
  stage: RecoveryStage;
  estimatedImpact: number;
  claimedImpact: number;
  measuredImpact: number | null;
  /** measured minus claimed. Null when nothing was measured. */
  claimVariance: number | null;
  attributionConfidence: string | null;
  implementedAt: string | null;
  verifiedAt: string | null;
}

export interface RecoveryBucket {
  key: string;
  count: number;
  estimatedImpact: number;
  claimedImpact: number;
  measuredImpact: number;
}

export interface RecoveryTotals {
  identifiedDollars: number;
  identifiedCount: number;
  approvedDollars: number;
  approvedCount: number;
  implementedExpectedDollars: number;
  implementedClaimedDollars: number;
  implementedCount: number;
  measuredDollars: number;
  measuredCount: number;
  unmeasuredClaimDollars: number;
  unmeasuredClaimCount: number;
  declinedDollars: number;
  declinedCount: number;
}

export interface ValueRecoveryReport {
  companyId: string;
  generatedAt: string;
  totals: RecoveryTotals;
  byCategory: RecoveryBucket[];
  byAgent: RecoveryBucket[];
  byConfidence: RecoveryBucket[];
  /** Measured dollars over claimed dollars on implemented work. Evidence ratio. */
  measurementRate: number | null;
  /** Share of implemented opportunities that carry a measurement, 0 to 1. */
  measurementCoverage: number;
  lines: RecoveryLine[];
  caveats: string[];
}
