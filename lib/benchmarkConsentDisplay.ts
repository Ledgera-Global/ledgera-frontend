import type {
  ConsentHistoryEntry,
  ParticipationConsent,
} from "./types/benchmarkConsent";

/**
 * Presentation rules for the participation consent surface.
 *
 * Three decisions live here rather than in the panel component, because each of
 * them is a claim about what the customer agreed to and a component that got one
 * wrong would still render correctly.
 *
 * 1. Status is derived from `participating` plus `staleConsent`, never from the
 *    presence of history. A company that withdrew has a history and is not a
 *    participant, and those two facts have to read differently on screen.
 * 2. Dates are formatted in UTC from the ISO string without touching the host
 *    locale, so the server-rendered and client-rendered markup agree.
 * 3. An action the surface does not recognise is displayed as written. The
 *    backend treats it as not granted, and the screen says "not granted" too
 *    rather than pretending the row is a withdrawal.
 */

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export const NO_DECISION_DATE = "no decision recorded";

/** Format an ISO timestamp as a stable, locale-independent date. */
export function formatConsentDate(iso: string | null): string {
  if (!iso) return NO_DECISION_DATE;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "date unavailable";
  const month = MONTH_NAMES[parsed.getUTCMonth()];
  return `${parsed.getUTCDate()} ${month} ${parsed.getUTCFullYear()}`;
}

export type ConsentStatus = "participating" | "stale" | "withdrawn" | "undecided";

/** Where the company stands, in the order the backend defines it. */
export function consentStatus(consent: ParticipationConsent): ConsentStatus {
  if (consent.participating) {
    return consent.staleConsent ? "stale" : "participating";
  }
  return consent.decidedAt === null ? "undecided" : "withdrawn";
}

const STATUS_LABEL: Record<ConsentStatus, string> = {
  participating: "Participating",
  stale: "Participating on older terms",
  withdrawn: "Withdrawn",
  undecided: "Not decided",
};

export function statusLabel(consent: ParticipationConsent): string {
  return STATUS_LABEL[consentStatus(consent)];
}

const STATUS_CLASS: Record<ConsentStatus, string> = {
  participating: "bg-brand-400/10 text-brand-200 border-brand-400/20",
  stale: "bg-amber-400/10 text-amber-200 border-amber-400/20",
  withdrawn: "bg-white/5 text-surface-300 border-white/10",
  undecided: "bg-white/5 text-surface-400 border-white/10",
};

export function statusClass(consent: ParticipationConsent): string {
  return STATUS_CLASS[consentStatus(consent)];
}

/**
 * The single line under the status pill.
 *
 * "Not decided" and "withdrawn" both mean the figures are excluded, but one is
 * an absence and the other is an instruction, so they are not collapsed.
 */
export function standingLine(consent: ParticipationConsent): string {
  const status = consentStatus(consent);
  if (status === "undecided") {
    return "Figures are excluded from every cohort. Nothing is shared until you say yes.";
  }
  if (status === "withdrawn") {
    return `Excluded since ${formatConsentDate(consent.decidedAt)}. Future cohort builds will not include these figures.`;
  }
  if (status === "stale") {
    return `Joined ${formatConsentDate(consent.decidedAt)} under terms ${consent.policyVersion ?? "unknown"}. The terms have since been updated.`;
  }
  return `Joined ${formatConsentDate(consent.decidedAt)} under terms ${consent.policyVersion ?? "unknown"}.`;
}

/** True when the terms in force differ from the terms the grant was made under. */
export function needsReconsent(consent: ParticipationConsent): boolean {
  return consent.staleConsent;
}

/** A human label for one recorded action, falling back to the stored value. */
export function actionLabel(action: string): string {
  if (action === "granted") return "Granted";
  if (action === "revoked") return "Withdrawn";
  return action;
}

/**
 * Whether a recorded row counts as consent in force.
 *
 * Only an exact `granted` does. This mirrors the backend's fail-closed rule, so
 * an unrecognised value cannot appear to the customer as a standing grant.
 */
export function isGrantAction(action: string): boolean {
  return action === "granted";
}

const ACTION_CLASS_GRANT = "bg-brand-400/10 text-brand-200 border-brand-400/20";
const ACTION_CLASS_OTHER = "bg-white/5 text-surface-300 border-white/10";

export function actionClass(action: string): string {
  return isGrantAction(action) ? ACTION_CLASS_GRANT : ACTION_CLASS_OTHER;
}

/** Newest first, without mutating the array the backend sent. */
export function newestFirst(
  history: readonly ConsentHistoryEntry[]
): ConsentHistoryEntry[] {
  return [...history].sort(
    (left, right) =>
      new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
  );
}

/** What to say when no decision has ever been recorded. */
export const EMPTY_HISTORY_NOTE =
  "No decision has been recorded. Silence is not consent: the company is not a participant.";

/** Who recorded a decision, when the record names someone. */
export function actorLabel(entry: ConsentHistoryEntry): string {
  if (entry.actorUserId && entry.actorUserId.length > 0) {
    return `user ${entry.actorUserId.slice(0, 8)}`;
  }
  return "automation";
}
