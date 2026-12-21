"use client";
import { useParams } from "next/navigation";
import { useState } from "react";
import { CreateWorkItemForm } from "@/components/financeOps/CreateWorkItemForm";
import { WorkItemCard } from "@/components/financeOps/WorkItemCard";
import { useAuth } from "@/lib/auth-context";
import { fetchAssignedCompanies, fetchWorkItems } from "@/lib/financeOpsClient";
import { useFinanceOps } from "@/lib/useFinanceOps";

import {
    Card,
    EmptyState,
    ErrorState,
    GhostButton,
    LoadingBlock,
    PageHeader,
    PrimaryButton,
} from "@/components/internal/ui";

const STATUS_FILTERS = [
    { value: "", label: "All open" },
    { value: "open", label: "Open" },
    { value: "in_progress", label: "In progress" },
    { value: "blocked", label: "Blocked" },
    { value: "pending_approval", label: "Waiting for approval" },
] as const;

/**
 * The company's financial work queue.
 *
 * Actions are offered only where the server's policy allows them. The caller's
 * role and identity determine what `WorkItemActions` renders; the backend
 * remains the authority and re-checks every transition.
 */
export default function WorkQueuePage() {
    const params = useParams<{ companyId: string }>();
    const companyId = params.companyId;
    const { user } = useAuth();
    const [statusFilter, setStatusFilter] = useState("");
    const [includeClosed, setIncludeClosed] = useState(false);
    const [creating, setCreating] = useState(false);

    const assignment = useFinanceOps(
        async () => {
            const companies = await fetchAssignedCompanies();
            return companies.find((entry) => entry.companyId === companyId) ?? null;
        },
        [companyId]
    );

    const work = useFinanceOps(
        () => fetchWorkItems(companyId, { includeClosed }),
        [companyId, includeClosed]
    );

    if (assignment.loading || work.loading) return <LoadingBlock rows={5} />;
    if (assignment.error) {
        return <ErrorState message={assignment.error} onRetry={assignment.reload} />;
    }
    if (work.error) {
        return <ErrorState message={work.error} onRetry={work.reload} />;
    }
    if (!assignment.data) {
        return (
            <EmptyState
                title="This company is not assigned to you"
                body="Ask a finance manager to assign you before opening its queue."
            />
        );
    }

    const role = assignment.data.role;
    const currentUserId = user?.id ?? "";
    const items = (work.data ?? []).filter((item) =>
        statusFilter ? item.status === statusFilter : true
    );

    return (
        <div>
            <PageHeader
                title="Work queue"
                subtitle="Receivables, payables, reconciliations, and the rest of this company's financial work. Completion requires a note and evidence; approval stays separate from preparation."
                actions={
                    <PrimaryButton type="button" onClick={() => setCreating((open) => !open)}>
                        {creating ? "Close form" : "New work item"}
                    </PrimaryButton>
                }
            />

            {creating ? (
                <div className="mb-6">
                    <CreateWorkItemForm
                        companyId={companyId}
                        onCreated={() => {
                            setCreating(false);
                            work.reload();
                        }}
                        onCancel={() => setCreating(false)}
                    />
                </div>
            ) : null}

            <Card
                title={`${items.length} item${items.length === 1 ? "" : "s"}`}
                subtitle={includeClosed ? "Including completed work" : "Open work only"}
                actions={
                    <div className="flex flex-wrap gap-2">
                        <GhostButton
                            type="button"
                            onClick={() => setIncludeClosed((value) => !value)}
                        >
                            {includeClosed ? "Hide closed" : "Show closed"}
                        </GhostButton>
                    </div>
                }
            >
                <div className="mb-4 flex flex-wrap gap-2">
                    {STATUS_FILTERS.map((filter) => (
                        <button
                            key={filter.value}
                            type="button"
                            onClick={() => setStatusFilter(filter.value)}
                            aria-pressed={statusFilter === filter.value}
                            className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                                statusFilter === filter.value
                                    ? "border-brand-400/50 bg-brand-400/10 text-brand-100"
                                    : "border-white/10 text-surface-400 hover:text-surface-200"
                            }`}
                        >
                            {filter.label}
                        </button>
                    ))}
                </div>

                {items.length === 0 ? (
                    <EmptyState
                        title="No work matches"
                        body="Change the filter, include closed work, or raise a new item."
                    />
                ) : (
                    <ul className="space-y-4">
                        {items.map((item) => (
                            <li key={item.id}>
                                <WorkItemCard
                                    companyId={companyId}
                                    item={item}
                                    role={role}
                                    currentUserId={currentUserId}
                                    onChanged={work.reload}
                                />
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
        </div>
    );
}

