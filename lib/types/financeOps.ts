/**
 * Financial operations — client contracts.
 *
 * Mirrors `ledgera-backend/src/financeOps/types.ts`. Amounts are integer cents.
 * A missing figure is `unavailable`, never zero, and `my-finance` is the
 * customer's own tenant-scoped view while every other endpoint is the internal,
 * assignment-gated workbench.
 */

export type FinanceOpsRole = "accountant" | "manager";

export const FINANCE_OPS_ROLES: readonly FinanceOpsRole[] = [
    "accountant",
    "manager",
];

export const FINANCE_OPS_ROLE_LABELS: Record<FinanceOpsRole, string> = {
    accountant: "Accountant",
    manager: "Finance manager",
};

export type FinancialTruthState = "estimated" | "reconciled" | "finalized";

export interface FinancialFigure<T> {
    status: "available" | "unavailable";
    value: T | null;
    truth: FinancialTruthState | null;
    source: string;
    asOf: string | null;
    note: string | null;
}

export type AgingBucket = "0-30" | "31-60" | "61-90" | "90+";

export const AGING_BUCKETS: readonly AgingBucket[] = [
    "0-30",
    "31-60",
    "61-90",
    "90+",
];

export interface ReceivableRow {
    jobId: string;
    completedAt: string;
    invoicedCents: number;
    collectedCents: number;
    outstandingCents: number;
    daysOutstanding: number;
    bucket: AgingBucket;
}

export interface AgingSummary {
    companyId: string;
    asOf: string;
    truth: FinancialTruthState;
    source: string;
    note: string;
    totalOutstandingCents: number;
    buckets: Record<AgingBucket, number>;
    receivables: ReceivableRow[];
    unpricedJobIds: string[];
}

export interface PayablesSummary {
    companyId: string;
    asOf: string;
    aggregate: FinancialFigure<number>;
    source: string;
    billLevel: {
        status: "unavailable";
        reason: string;
    };
}

export interface AssignedCompany {
    companyId: string;
    companyName: string;
    role: FinanceOpsRole;
    assignedAt: string;
}

export interface StaffMember {
    userId: string;
    name: string;
    email: string;
}

export interface AssignmentView extends AssignedCompany {
    userId: string;
    staffName: string;
    staffEmail: string;
    active: boolean;
    assignedBy: string | null;
    endedAt: string | null;
}

export interface WorkItemView {
    id: string;
    companyId: string;
    kind: string;
    title: string;
    detail: string | null;
    source: string;
    sourceId: string | null;
    status: string;
    priority: string;
    amountCents: number | null;
    dueAt: string | null;
    assignedToUserId: string | null;
    notes: string | null;
    evidenceUri: string | null;
    resolutionNote: string | null;
    completedByUserId: string | null;
    completedAt: string | null;
    approvalStatus: string;
    requiresApproval: boolean;
    approvedByUserId: string | null;
    approvedAt: string | null;
    createdAt: string;
    updatedAt: string;
    overdue: boolean;
}

export interface CloseTaskView {
    id: string;
    companyId: string;
    periodId: string;
    key: string;
    label: string;
    required: boolean;
    status: string;
    ownerUserId: string | null;
    evidenceUri: string | null;
    completedByUserId: string | null;
    completedAt: string | null;
    note: string | null;
    updatedAt: string;
}

export interface ClosePeriodView {
    id: string;
    companyId: string;
    periodLabel: string;
    periodStart: string;
    periodEnd: string;
    status: string;
    closedByUserId: string | null;
    closedAt: string | null;
    reopenReason: string | null;
    tasks: CloseTaskView[];
    blockers: string[];
    createdAt: string;
    updatedAt: string;
}

export interface AuditEventView {
    id: string;
    companyId: string;
    actorUserId: string | null;
    entityType: string;
    entityId: string;
    action: string;
    detail: Record<string, unknown>;
    createdAt: string;
}

export interface OperationsOverview {
    companyId: string;
    companyName: string;
    asOf: string;
    role: FinanceOpsRole;
    receivables: AgingSummary;
    payables: PayablesSummary;
    work: {
        open: number;
        overdue: number;
        pendingApproval: number;
        blocked: number;
        total: number;
    };
    close: ClosePeriodView | null;
    cash: FinancialFigure<{
        collectedCents: number;
        jobCashCents: number;
        divergenceCents: number;
    }>;
}

/** The customer's own financial position. Tenant-scoped, not assignment-gated. */
export interface CustomerFinanceView {
    companyId: string;
    asOf: string;
    receivables: AgingSummary;
    payables: PayablesSummary;
    cash: FinancialFigure<{
        collectedCents: number;
        jobCashCents: number;
        divergenceCents: number;
    }>;
}

export type FinanceWorkKind =
    | "ar_collection"
    | "ap_review"
    | "bank_reconciliation"
    | "gl_review"
    | "close_task"
    | "period_reopen"
    | "custom";

export const WORK_KINDS: readonly FinanceWorkKind[] = [
    "ar_collection",
    "ap_review",
    "bank_reconciliation",
    "gl_review",
    "close_task",
    "period_reopen",
    "custom",
];

export const WORK_KIND_LABELS: Record<FinanceWorkKind, string> = {
    ar_collection: "Receivables collection",
    ap_review: "Payables review",
    bank_reconciliation: "Bank reconciliation",
    gl_review: "General ledger review",
    close_task: "Close task",
    period_reopen: "Period reopen",
    custom: "Custom work",
};

export type WorkAction =
    | "start"
    | "block"
    | "unblock"
    | "submit"
    | "approve"
    | "reject"
    | "complete"
    | "waive"
    | "reopen";

export type CloseTaskAction = "start" | "complete" | "waive" | "reopen";
