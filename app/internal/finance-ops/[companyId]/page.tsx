"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FigureBlock, StatTile, StatusPill, statusTone } from "@/components/financeOps/primitives";
import { fetchOverview } from "@/lib/financeOpsClient";
import { useFinanceOps } from "@/lib/useFinanceOps";

import {
    Card,
    EmptyState,
    ErrorState,
    LoadingBlock,
    PageHeader,
} from "@/components/internal/ui";
import {
    agingRows,
    closeStatusLabel,
    formatCents,
    formatDate,
    ROLE_LABELS,
} from "@/lib/financeOpsDisplay";

/**
 * One company's operations overview.
 *
 * Every figure is labelled with its source and truth state. Receivables come
 * from completed jobs; payables may be unavailable because no vendor-bill table
 * is connected, and cash exposes the divergence between two independent
 * collection records rather than hiding it inside one total.
 */
export default function CompanyOverviewPage() {
    const params = useParams<{ companyId: string }>();
    const companyId = params.companyId;

    const { data, error, loading, reload } = useFinanceOps(
        () => fetchOverview(companyId),
        [companyId]
    );

    if (loading) return <LoadingBlock rows={5} />;
    if (error) return <ErrorState message={error} onRetry={reload} />;
    if (!data) return <LoadingBlock rows={5} />;

    const base = `/internal/finance-ops/${encodeURIComponent(companyId)}`;
    const aging = agingRows(data.receivables.buckets);

    return (
        <div>
            <PageHeader
                title={data.companyName}
                subtitle={`Your role on this company: ${ROLE_LABELS[data.role]}. Figures are as of ${formatDate(data.asOf)}.`}
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatTile
                    label="Open work"
                    value={String(data.work.open)}
                    hint={`${data.work.overdue} overdue`}
                />
                <StatTile
                    label="Waiting for approval"
                    value={String(data.work.pendingApproval)}
                    hint={`${data.work.blocked} blocked`}
                />
                <StatTile
                    label="Outstanding receivables"
                    value={formatCents(data.receivables.totalOutstandingCents)}
                    hint={`${data.receivables.truth} · ${data.receivables.source}`}
                />
                <StatTile
                    label="Latest close"
                    value={data.close ? closeStatusLabel(data.close.status) : "None"}
                    hint={data.close ? data.close.periodLabel : "No period opened"}
                />
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
                <div className="space-y-6">
                    <Card title="Receivables aging" subtitle={data.receivables.note}>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {aging.map((row) => (
                                <div
                                    key={row.bucket}
                                    className="rounded-2xl border border-white/10 bg-surface-950/40 p-4"
                                >
                                    <p className="text-[11px] uppercase tracking-wider text-surface-500">
                                        {row.label}
                                    </p>
                                    <p className="mt-2 text-lg font-semibold text-white">
                                        {formatCents(row.cents)}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {data.receivables.unpricedJobIds.length > 0 ? (
                            <p className="mt-4 text-xs text-amber-200">
                                {data.receivables.unpricedJobIds.length} job
                                {data.receivables.unpricedJobIds.length === 1 ? "" : "s"} could
                                not be converted to whole cents and are not included in the
                                total.
                            </p>
                        ) : null}
                    </Card>

                    <Card
                        title="Work and close"
                        actions={
                            <Link
                                href={`${base}/work`}
                                className="text-xs font-medium text-brand-200 hover:text-brand-100"
                            >
                                Open queue
                            </Link>
                        }
                    >
                        <div className="grid gap-3 sm:grid-cols-3">
                            <StatTile label="Open" value={String(data.work.open)} />
                            <StatTile
                                label="Pending approval"
                                value={String(data.work.pendingApproval)}
                            />
                            <StatTile label="Blocked" value={String(data.work.blocked)} />
                        </div>

                        {data.close ? (
                            <div className="mt-4 rounded-2xl border border-white/10 bg-surface-950/40 p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-sm font-medium text-white">
                                        Close {data.close.periodLabel}
                                    </p>
                                    <StatusPill
                                        label={closeStatusLabel(data.close.status)}
                                        tone={statusTone(data.close.status)}
                                    />
                                </div>
                                {data.close.blockers.length > 0 ? (
                                    <p className="mt-2 text-xs text-surface-400">
                                        {data.close.blockers.length} required item
                                        {data.close.blockers.length === 1 ? "" : "s"} still open.
                                    </p>
                                ) : null}
                            </div>
                        ) : (
                            <div className="mt-4">
                                <EmptyState
                                    title="No close period opened"
                                    body="Open the month to start its checklist."
                                />
                            </div>
                        )}
                    </Card>
                </div>

                <div className="space-y-6">
                    <FigureBlock label="Accounts payable" figure={data.payables.aggregate} />

                    <Card title="Cash collection">
                        <div className="space-y-3">
                            {data.cash.status === "available" && data.cash.value ? (
                                <>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-surface-400">Recorded payments</span>
                                        <span className="font-medium text-white">
                                            {formatCents(data.cash.value.collectedCents)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-surface-400">Job cash collected</span>
                                        <span className="font-medium text-white">
                                            {formatCents(data.cash.value.jobCashCents)}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-white/5 pt-3 text-sm">
                                        <span className="text-surface-400">Divergence</span>
                                        <span
                                            className={`font-medium ${
                                                data.cash.value.divergenceCents === 0
                                                    ? "text-emerald-200"
                                                    : "text-amber-200"
                                            }`}
                                        >
                                            {formatCents(data.cash.value.divergenceCents)}
                                        </span>
                                    </div>
                                    <p className="text-xs leading-relaxed text-surface-500">
                                        {data.cash.note ?? data.cash.source}
                                    </p>
                                </>
                            ) : (
                                <p className="text-sm text-surface-400">
                                    {data.cash.note ?? "Cash collection is not available."}
                                </p>
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
