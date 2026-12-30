"use client";
import { useState } from "react";
import { DecisionRefusalNotice } from "@/components/decisions/DecisionRefusalNotice";
import { Button } from "@/components/lids/Button";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { StatusPill } from "@/components/lids/StatusPill";

import {
    ACTION_CHOICES,
    actionChoice,
    buildActionProposal,
} from "@/lib/decisions/proposals";
import type {
    DecisionActionProposal,
    DecisionActionReview,
} from "@/lib/types/decisions";

interface ActionReviewPanelProps {
    reviewing: boolean;
    review: DecisionActionReview | null;
    refused: boolean;
    canSubmit: boolean;
    onReview: (proposal: DecisionActionProposal) => Promise<void>;
    onClear: () => void;
}

export function ActionReviewPanel({
    reviewing,
    review,
    refused,
    canSubmit,
    onReview,
    onClear,
}: ActionReviewPanelProps) {
    const [action, setAction] = useState("issue_reconciliation_report");
    const [amountUsd, setAmountUsd] = useState("");
    const [rationale, setRationale] = useState("");
    const [error, setError] = useState<string | null>(null);
    const choice = actionChoice(action);

    function selectAction(nextAction: string) {
        setAction(nextAction);
        setAmountUsd("");
        setError(null);
    }

    async function submit() {
        const proposal = buildActionProposal(action, amountUsd, rationale);
        if (!proposal) {
            setError(
                choice?.monetary
                    ? "Enter a non-negative amount in USD and a rationale."
                    : "Select a registered action and enter a rationale."
            );
            return;
        }
        setError(null);
        await onReview(proposal);
    }

    return (
        <section aria-labelledby="action-review-heading" className="space-y-6">
            <SectionHeading
                eyebrow="5. Review an action"
                title="Test authority without executing anything"
                description="The proposal passes through the same authority registry as a write. Approval here is a review result only; no action is executed or recorded."
                headingId="action-review-heading"
            />
            <div className="led-card p-6">
                <form
                    className="grid gap-4 md:grid-cols-2"
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (canSubmit) void submit();
                    }}
                >
                    <label className="text-sm font-medium">
                        Action
                        <select
                            className="mt-2 min-h-11 w-full rounded-[4px] border border-led-line bg-led-white px-3 py-2"
                            value={action}
                            onChange={(event) => selectAction(event.target.value)}
                        >
                            {ACTION_CHOICES.map((item) => (
                                <option key={item.action} value={item.action}>
                                    {item.label}
                                </option>
                            ))}
                        </select>
                    </label>
                    {choice?.monetary && (
                        <label className="text-sm font-medium">
                            Amount (USD)
                            <input
                                className="mt-2 min-h-11 w-full rounded-[4px] border border-led-line bg-led-white px-3 py-2"
                                type="number"
                                inputMode="decimal"
                                min="0"
                                step="0.01"
                                value={amountUsd}
                                onChange={(event) => setAmountUsd(event.target.value)}
                            />
                        </label>
                    )}
                    <p className="text-sm leading-6 text-led-slate md:col-span-2">
                        {choice?.description} Minimum authority:{" "}
                        <span className="font-medium text-led-graphite">
                            {choice?.minimumAuthority}
                        </span>
                        .
                    </p>
                    <label className="text-sm font-medium md:col-span-2">
                        Rationale
                        <textarea
                            className="mt-2 min-h-24 w-full rounded-[4px] border border-led-line bg-led-white px-3 py-2"
                            value={rationale}
                            maxLength={2000}
                            onChange={(event) => setRationale(event.target.value)}
                        />
                    </label>
                    <div className="flex flex-wrap items-center gap-3 md:col-span-2">
                        <Button type="submit" disabled={!canSubmit || reviewing}>
                            {reviewing ? "Reviewing..." : "Review action"}
                        </Button>
                        {review && (
                            <Button variant="secondary" onClick={onClear}>
                                Clear review
                            </Button>
                        )}
                    </div>
                    {!canSubmit && (
                        <p className="text-sm text-led-slate md:col-span-2">
                            Sign in to review an action for your own company.
                        </p>
                    )}
                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-led-unfavorable md:col-span-2"
                        >
                            {error}
                        </p>
                    )}
                </form>
            </div>

            {review && refused && <DecisionRefusalNotice review={review} />}
            {review && !refused && <AuthorizedReview review={review} />}
        </section>
    );
}

function AuthorizedReview({ review }: { review: DecisionActionReview }) {
    const findings = review.reasoning ?? [];
    const evidence = review.counterevidence;
    const hasAdverseEvidence =
        evidence?.items.some((item) => item.kind !== "no_adverse_evidence") ?? false;

    return (
        <article className="led-card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <p className="led-eyebrow">Review result</p>
                    <h3 className="mt-2 text-xl font-semibold">
                        Authorized for review only
                    </h3>
                </div>
                <StatusPill tone="favorable">HTTP {review.httpStatus}</StatusPill>
            </div>
            <p className="mt-4 text-sm leading-6 text-led-graphite">
                {review.detail}
            </p>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                    <dt className="led-eyebrow">Required authority</dt>
                    <dd className="mt-1">{review.required ?? "None established"}</dd>
                </div>
                <div>
                    <dt className="led-eyebrow">Held authority</dt>
                    <dd className="mt-1">{review.held ?? "None established"}</dd>
                </div>
            </dl>
            {review.reasoningRefusal && (
                <p className="mt-4 border-l-2 border-led-attention pl-3 text-sm leading-6">
                    {review.reasoningRefusal.refusalReason}
                </p>
            )}
            {findings.length > 0 && (
                <ul className="mt-5 space-y-3">
                    {findings.map((finding) => (
                        <li
                            key={`${finding.constraintId}:${finding.subjectId}`}
                            className="border-t border-led-line pt-3 text-sm leading-6"
                        >
                            <StatusPill
                                tone={
                                    finding.severity === "hard"
                                        ? "unfavorable"
                                        : "attention"
                                }
                            >
                                {finding.severity}
                            </StatusPill>
                            <p className="mt-2">{finding.message}</p>
                        </li>
                    ))}
                </ul>
            )}
            {evidence && hasAdverseEvidence && (
                <div className="mt-5 border-t border-led-line pt-4">
                    <p className="led-eyebrow">Counterevidence</p>
                    <ul className="mt-3 space-y-3">
                        {evidence.items
                            .filter((item) => item.kind !== "no_adverse_evidence")
                            .map((item) => (
                                <li key={item.id} className="text-sm leading-6">
                                    {item.statement}
                                </li>
                            ))}
                    </ul>
                </div>
            )}
            <p className="led-figure-note mt-5">
                This review does not execute or record the action. Recording a
                real decision requires the governance decision workflow.
            </p>
        </article>
    );
}
