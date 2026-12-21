"use client";
import { useParams } from "next/navigation";
import { Card, EmptyState, ErrorState, LoadingBlock, PageHeader } from "@/components/internal/ui";
import { fetchAuditTrail } from "@/lib/financeOpsClient";
import { formatDate } from "@/lib/financeOpsDisplay";
import { useFinanceOps } from "@/lib/useFinanceOps";

/** The record of who did what, in order. */
export default function AuditTrailPage() {
    const params = useParams<{ companyId: string }>();
    const companyId = params.companyId;

    const { data, error, loading, reload } = useFinanceOps(
        () => fetchAuditTrail(companyId, 200),
        [companyId]
    );

    if (loading) return <LoadingBlock rows={6} />;
    if (error) return <ErrorState message={error} onRetry={reload} />;

    const events = data ?? [];

    return (
        <div>
            <PageHeader
                title="Audit trail"
                subtitle="Every assignment, work action, and close decision recorded for this company. The list is newest first."
            />

            <Card title={`${events.length} event${events.length === 1 ? "" : "s"}`}>
                {events.length === 0 ? (
                    <EmptyState
                        title="No recorded events"
                        body="Actions taken in this workbench appear here with the actor and timestamp."
                    />
                ) : (
                    <ol className="divide-y divide-white/5">
                        {events.map((event) => (
                            <li key={event.id} className="py-4">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <p className="text-sm font-medium text-white">
                                        {event.action.replace(/_/g, " ")} · {event.entityType}
                                    </p>
                                    <p className="text-xs text-surface-500">
                                        {formatDate(event.createdAt)}
                                    </p>
                                </div>
                                <p className="mt-1 text-xs text-surface-400">
                                    Actor {event.actorUserId ?? "system"} · {event.entityId}
                                </p>
                                {Object.keys(event.detail).length > 0 ? (
                                    <pre className="mt-2 overflow-x-auto rounded-xl border border-white/5 bg-surface-950/50 p-3 text-[11px] leading-relaxed text-surface-400">
                                        {JSON.stringify(event.detail, null, 2)}
                                    </pre>
                                ) : null}
                            </li>
                        ))}
                    </ol>
                )}
            </Card>
        </div>
    );
}
