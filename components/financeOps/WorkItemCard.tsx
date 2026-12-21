"use client";
import { StatusPill, statusTone } from "@/components/financeOps/primitives";
import { WorkItemActions } from "@/components/financeOps/WorkItemActions";
import {
    formatCents,
    formatDate,
    isWorkFinished,
    kindLabel,
    workStatusLabel,
} from "@/lib/financeOpsDisplay";
import type { FinanceOpsRole, WorkItemView } from "@/lib/types/financeOps";

/** One piece of financial work, with its provenance and controls. */
export function WorkItemCard({
    companyId,
    item,
    role,
    currentUserId,
    onChanged,
}: {
    companyId: string;
    item: WorkItemView;
    role: FinanceOpsRole;
    currentUserId: string;
    onChanged: () => void;
}) {
    return (
        <article className="rounded-2xl border border-white/10 bg-surface-900/40 p-5">
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-medium text-white">{item.title}</h3>
                        {item.requiresApproval ? (
                            <StatusPill label="Approval required" tone="warn" />
                        ) : null}
                    </div>
                    <p className="mt-1 text-xs text-surface-400">
                        {kindLabel(item.kind)} · source {item.source}
                        {item.dueAt ? ` · due ${formatDate(item.dueAt)}` : ""}
                        {item.overdue ? " · overdue" : ""}
                    </p>
                </div>
                <StatusPill label={workStatusLabel(item.status)} tone={statusTone(item.status)} />
            </header>

            {item.detail ? (
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-surface-300">
                    {item.detail}
                </p>
            ) : null}

            <dl className="mt-4 grid gap-3 sm:grid-cols-3">
                <div>
                    <dt className="text-[11px] uppercase tracking-wider text-surface-500">Amount</dt>
                    <dd className="mt-0.5 text-sm text-surface-200">{formatCents(item.amountCents)}</dd>
                </div>
                <div>
                    <dt className="text-[11px] uppercase tracking-wider text-surface-500">
                        Approval
                    </dt>
                    <dd className="mt-0.5 text-sm text-surface-200">
                        {item.approvalStatus.replace(/_/g, " ")}
                    </dd>
                </div>
                <div>
                    <dt className="text-[11px] uppercase tracking-wider text-surface-500">
                        Evidence
                    </dt>
                    <dd className="mt-0.5 truncate text-sm text-surface-200">
                        {item.evidenceUri ?? "Not attached"}
                    </dd>
                </div>
            </dl>

            {item.resolutionNote ? (
                <div className="mt-4 rounded-xl border border-white/10 bg-surface-950/40 p-3">
                    <p className="text-[11px] uppercase tracking-wider text-surface-500">
                        {isWorkFinished(item) ? "Resolution" : "Latest note"}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-surface-300">
                        {item.resolutionNote}
                    </p>
                </div>
            ) : null}

            {item.notes ? (
                <p className="mt-3 text-xs leading-relaxed text-surface-400">
                    Note: {item.notes}
                </p>
            ) : null}

            <WorkItemActions
                companyId={companyId}
                item={item}
                role={role}
                currentUserId={currentUserId}
                onChanged={onChanged}
            />
        </article>
    );
}
