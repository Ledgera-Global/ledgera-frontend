import type { RecoveryBucket, RecoveryLine, RecoveryStage } from "@/lib/types/valueRecovery";

/**
 * Presentation helpers for the Value Recovery Ledger.
 *
 * Nothing here computes a financial figure. Every dollar arrives from the
 * backend already resolved into one of four stages, and these helpers only
 * decide how to print it. The one rule this file protects: there is no function
 * that adds stages together, because that addition is the mistake the ledger
 * exists to prevent.
 */

export const STAGE_LABEL: Record<RecoveryStage, string> = {
    suggested: "Suggested",
    approved: "Approved",
    declined: "Declined",
    implemented: "Implemented",
};

export const STAGE_CLASSES: Record<RecoveryStage, string> = {
    suggested: "border-white/15 bg-white/5 text-surface-300",
    approved: "border-sky-400/30 bg-sky-400/10 text-sky-300",
    declined: "border-white/10 bg-white/[0.02] text-surface-500",
    implemented: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
};

/** Whole dollars, with a leading minus where the value is negative. */
export function formatDollars(value: number): string {
    const rounded = Math.round(value);
    const sign = rounded < 0 ? "-" : "";
    return `${sign}$${Math.abs(rounded).toLocaleString("en-US")}`;
}

/** Exact dollars and cents, for a variance where the cents matter. */
export function formatDollarsExact(value: number): string {
    return value.toLocaleString("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

/** A measured figure, or an explicit dash when nothing was measured. */
export function formatNullableDollars(value: number | null): string {
    return value === null ? "—" : formatDollars(value);
}

/** A share as a whole percentage. */
export function formatPercent(ratio: number): string {
    return `${Math.round(ratio * 100)}%`;
}

/**
 * One line about how much of the claimed value the books confirmed.
 *
 * A null rate means no implemented work carries a claim, so there is nothing to
 * measure against — which is different from measuring zero, and is said
 * differently.
 */
export function measurementVerdict(
    rate: number | null,
    coverage: number
): { label: string; className: string; detail: string } {
    if (rate === null) {
        return {
            label: "Nothing claimed yet",
            className: "border-white/15 bg-white/5 text-surface-300",
            detail:
                "No implemented opportunity carries a claimed value, so there is no claim to measure the books against.",
        };
    }

    if (coverage < 1) {
        return {
            label: "Partially measured",
            className: "border-amber-400/30 bg-amber-400/10 text-amber-300",
            detail: `Only ${formatPercent(coverage)} of implemented work has a measurement. The confirmed share covers that part, not all of it.`,
        };
    }

    if (rate >= 1) {
        return {
            label: "Confirmed by the books",
            className: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
            detail:
                "Measured dollars met or exceeded the claimed amount. An overshoot can also mean the metric moved for other reasons, so it is a signal rather than proof.",
        };
    }

    if (rate >= 0.5) {
        return {
            label: "Partly confirmed",
            className: "border-amber-400/30 bg-amber-400/10 text-amber-300",
            detail: `The books confirmed ${formatPercent(rate)} of the claimed value. The remainder did not show up in company records.`,
        };
    }

    return {
        label: "Mostly unconfirmed",
        className: "border-red-400/30 bg-red-400/10 text-red-300",
        detail: `The books confirmed only ${formatPercent(rate)} of the claimed value. Treat the rest as an owner estimate, not a result.`,
    };
}

/** A short date, or an em dash when the field is absent. */
export function formatDate(value: string | null): string {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

/** A bucket key as a readable label. */
export function bucketLabel(key: string): string {
    if (key === "unknown") return "Uncategorised";
    if (key === "unattributed") return "No attribution score";
    return key
        .replace(/[_-]+/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

/** True when a line has evidence behind it, false when it only has a claim. */
export function hasMeasurement(line: RecoveryLine): boolean {
    return line.measuredImpact !== null;
}

/**
 * Share of a bucket's identified dollars that the books measured.
 *
 * Exposed per bucket rather than as a dollar total on purpose: a bucket can
 * carry a large identified figure and no evidence at all, and this ratio is
 * what says so.
 */
export function bucketMeasurementShare(bucket: RecoveryBucket): number | null {
    if (bucket.estimatedImpact <= 0) return null;
    return bucket.measuredImpact / bucket.estimatedImpact;
}
