/**
 * Negotiated shapes for benchmark participation consent.
 *
 * These mirror the JSON the backend's `/benchmarks/:companyId/consent` route
 * returns, with dates as ISO strings because that is what crosses the wire. The
 * backend's own types use `Date`; the conversion happens at the boundary and
 * nowhere else.
 *
 * `action` is deliberately `string` rather than a union. The backend treats an
 * unrecognised action as "not granted", and a surface that could only hold two
 * values would be unable to display such a row honestly.
 */

export type ConsentAction = "granted" | "revoked";

/** One commitment shown before the owner decides. */
export interface ConsentTerm {
  heading: string;
  body: string;
}

/** One recorded decision. Immutable: the store only ever appends. */
export interface ConsentHistoryEntry {
  action: string;
  policyVersion: string;
  createdAt: string;
  actorUserId: string | null;
  reason: string | null;
}

/** Where the company stands, plus the terms and the full record. */
export interface ParticipationConsent {
  scope: string;
  currentPolicyVersion: string;
  participating: boolean;
  decidedAt: string | null;
  policyVersion: string | null;
  staleConsent: boolean;
  statement: string;
  terms: ConsentTerm[];
  history: ConsentHistoryEntry[];
}

/** The narrower answer a decision returns. */
export interface ConsentDecision {
  scope: string;
  participating: boolean;
  decidedAt: string | null;
  policyVersion: string | null;
  staleConsent: boolean;
  statement: string;
}
