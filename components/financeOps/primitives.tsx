"use client";
import type { ReactNode } from "react";
import { formatCents } from "@/lib/financeOpsDisplay";
import type { FinancialFigure } from "@/lib/types/financeOps";

/** Presentational primitives for the finance-operations workbench. */

export function StatusPill({
    label,
    tone = "neutral",
}: {
    label: string;
    tone?: "neutral" | "good" | "warn" | "bad" | "info";
}) {
    const tones = {
        neutral: "border-white/10 bg-white/5 text-surface-300",
        good: "border-emerald-400/25 bg-emerald-400/10 text-emerald-200",
        warn: "border-amber-400/25 bg-amber-400/10 text-amber-200",
        bad: "border-red-400/25 bg-red-400/10 text-red-200",
        info: "border-brand-400/25 bg-brand-400/10 text-brand-200",
    } as const;

    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${tones[tone]}`}
        >
            {label}
        </span>
    );
}

export function statusTone(status: string): "neutral" | "good" | "warn" | "bad" | "info" {
    switch (status) {
        case "done":
        case "closed":
        case "waived":
            return "good";
        case "blocked":
        case "rejected":
            return "bad";
        case "pending_approval":
        case "reopened":
        case "closing":
            return "warn";
        case "in_progress":
            return "info";
        default:
            return "neutral";
    }
}

export function StatTile({
    label,
    value,
    hint,
}: {
    label: string;
    value: ReactNode;
    hint?: string;
}) {
    return (
        <div className="rounded-2xl border border-white/10 bg-surface-900/40 px-4 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-surface-500">
                {label}
            </p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-white">{value}</p>
            {hint ? <p className="mt-1 text-xs text-surface-400">{hint}</p> : null}
        </div>
    );
}

/**
 * A financial figure with its provenance.
 *
 * `unavailable` is rendered as the reason, never as zero. An operator must be
 * able to tell "nothing is owed" from "we cannot see the balance".
 */
export function FigureBlock({
    label,
    figure,
}: {
    label: string;
    figure: FinancialFigure<number>;
}) {
    const available = figure.status === "available";

    return (
        <div className="rounded-2xl border border-white/10 bg-surface-950/40 p-4">
            <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-surface-300">{label}</p>
                <StatusPill
                    label={available ? (figure.truth ?? "available") : "unavailable"}
                    tone={available ? "info" : "warn"}
                />
            </div>
            <p className="mt-2 text-xl font-semibold text-white">
                {available ? formatCents(figure.value) : "Not available"}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-surface-400">
                {available
                    ? [figure.source, figure.note].filter(Boolean).join(" · ")
                    : figure.note ?? "The source has not supplied this figure."}
            </p>
        </div>
    );
}
