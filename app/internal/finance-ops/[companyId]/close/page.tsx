"use client";
import { useParams } from "next/navigation";
import { useState } from "react";
import { CloseTaskRow } from "@/components/financeOps/CloseTaskRow";
import { StatusPill, statusTone } from "@/components/financeOps/primitives";
import { closeStatusLabel, formatDate, previousPeriodLabel } from "@/lib/financeOpsDisplay";
import { useFinanceOps } from "@/lib/useFinanceOps";

import {
    Card,
    EmptyState,
    ErrorState,
    Field,
    GhostButton,
    LoadingBlock,
    Notice,
    PageHeader,
    PrimaryButton,
    TextArea,
    TextInput,
} from "@/components/internal/ui";
import {
    closePeriod,
    fetchAssignedCompanies,
    fetchClosePeriod,
    openClosePeriod,
    reopenPeriod,
} from "@/lib/financeOpsClient";

/**
 * One month's close checklist.
 *
 * A period can only be closed once it has ended and every required task is done
 * or explicitly waived. The backend enforces both; this page surfaces the
 * blockers the backend reports rather than calculating a second opinion.
 */
export default function ClosePage() {
    const params = useParams<{ companyId: string }>();
    const companyId = params.companyId;
    const [period, setPeriod] = useState(() => previousPeriodLabel(new Date()));
    const [busy, setBusy] = useState(false);
    const [actionError, setActionError] = useState<string | null>(null);
    const [reopenReason, setReopenReason] = useState("");
    const [showReopen, setShowReopen] = useState(false);

    const assignment = useFinanceOps(
        async () => {
            const companies = await fetchAssignedCompanies();
            return companies.find((entry) => entry.companyId === companyId) ?? null;
        },
        [companyId]
    );

    const close = useFinanceOps(
        () => fetchClosePeriod(companyId, period),
        [companyId, period]
    );

    if (assignment.loading || close.loading) return <LoadingBlock rows={6} />;
    if (assignment.error) {
        return <ErrorState message={assignment.error} onRetry={assignment.reload} />;
    }
    if (close.error) {
        return <ErrorState message={close.error} onRetry={close.reload} />;
    }
    if (!assignment.data) {
        return (
            <EmptyState
                title="This company is not assigned to you"
                body="Ask a finance manager to assign you before opening its close."
            />
        );
    }

    const role = assignment.data.role;
    const periodView = close.data;
    const manager = role === "manager";
    const isClosed = periodView?.status === "closed";

    async function act(action: () => Promise<unknown>) {
        setBusy(true);
        setActionError(null);
        try {
            await action();
            close.reload();
        } catch (err) {
            setActionError(
                err instanceof Error ? err.message : "The close could not be updated."
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <div>
            <PageHeader
                title="Monthly close"
                subtitle="Open a month, complete its checklist with evidence, then close it. A future month cannot be closed."
                actions={
                    <label className="block">
                        <span className="sr-only">Close period</span>
                        <TextInput
                            type="month"
                            aria-label="Close period"
                            value={period}
                            onChange={(event) => setPeriod(event.target.value)}
                        />
                    </label>
                }
            />

            {!periodView ? (
                <Card
                    title={`No close opened for ${period}`}
                    subtitle="Opening a period creates the standard checklist for this company."
                >
                    {actionError ? (
                        <div className="mb-4">
                            <Notice tone="error">{actionError}</Notice>
                        </div>
                    ) : null}
                    <PrimaryButton
                        type="button"
                        onClick={() => void act(() => openClosePeriod(companyId, period))}
                        disabled={busy}
                    >
                        {busy ? "Opening…" : `Open close for ${period}`}
                    </PrimaryButton>
                </Card>
            ) : (
                <div className="space-y-6">
                    <Card
                        title={`Close ${periodView.periodLabel}`}
                        subtitle={`Period ends ${formatDate(periodView.periodEnd)}`}
                        actions={
                            <StatusPill
                                label={closeStatusLabel(periodView.status)}
                                tone={statusTone(periodView.status)}
                            />
                        }
                    >
                        {periodView.reopenReason ? (
                            <p className="mb-4 text-xs text-amber-200">
                                Reopened: {periodView.reopenReason}
                            </p>
                        ) : null}

                        {periodView.blockers.length > 0 ? (
                            <div className="rounded-2xl border border-amber-400/25 bg-amber-400/5 p-4">
                                <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                                    Blocking closure
                                </p>
                                <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-surface-300">
                                    {periodView.blockers.map((blocker) => (
                                        <li key={blocker}>{blocker}</li>
                                    ))}
                                </ul>
                            </div>
                        ) : (
                            <p className="text-sm text-emerald-200">
                                Every required task is complete or explicitly waived.
                            </p>
                        )}

                        {actionError ? (
                            <div className="mt-4">
                                <Notice tone="error">{actionError}</Notice>
                            </div>
                        ) : null}

                        <div className="mt-4 flex flex-wrap gap-2">
                            {!isClosed ? (
                                <PrimaryButton
                                    type="button"
                                    onClick={() =>
                                        void act(() => closePeriod(companyId, periodView.id))
                                    }
                                    disabled={
                                        busy || periodView.blockers.length > 0 || !manager
                                    }
                                    title={
                                        manager
                                            ? undefined
                                            : "Only a finance manager may close a period."
                                    }
                                >
                                    {busy ? "Working…" : "Close period"}
                                </PrimaryButton>
                            ) : null}

                            {isClosed && manager ? (
                                <GhostButton
                                    type="button"
                                    onClick={() => setShowReopen((open) => !open)}
                                    disabled={busy}
                                >
                                    {showReopen ? "Cancel reopen" : "Reopen period"}
                                </GhostButton>
                            ) : null}
                        </div>

                        {showReopen ? (
                            <div className="mt-4 rounded-2xl border border-white/10 bg-surface-950/60 p-4">
                                <Field label="Why this period is being reopened">
                                    <TextArea
                                        rows={3}
                                        value={reopenReason}
                                        onChange={(event) =>
                                            setReopenReason(event.target.value)
                                        }
                                    />
                                </Field>
                                <div className="mt-3">
                                    <PrimaryButton
                                        type="button"
                                        disabled={busy || !reopenReason.trim()}
                                        onClick={() =>
                                            void act(async () => {
                                                await reopenPeriod(
                                                    companyId,
                                                    periodView.id,
                                                    reopenReason.trim()
                                                );
                                                setShowReopen(false);
                                                setReopenReason("");
                                            })
                                        }
                                    >
                                        {busy ? "Reopening…" : "Confirm reopen"}
                                    </PrimaryButton>
                                </div>
                            </div>
                        ) : null}
                    </Card>

                    <Card title="Checklist" subtitle="Required tasks must be done or waived.">
                        <ul className="space-y-3">
                            {periodView.tasks.map((task) => (
                                <CloseTaskRow
                                    key={task.id}
                                    companyId={companyId}
                                    periodId={periodView.id}
                                    task={task}
                                    role={role}
                                    periodClosed={isClosed}
                                    onChanged={close.reload}
                                />
                            ))}
                        </ul>
                    </Card>
                </div>
            )}
        </div>
    );
}
