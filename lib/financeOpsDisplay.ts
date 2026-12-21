import { AGING_BUCKETS } from "./types/financeOps";

import type {
    AgingBucket,
    CloseTaskView,
    FinanceOpsRole,
    WorkItemView,
} from "./types/financeOps";

/** Format integer cents as currency. Null stays unknown rather than $0.00. */
export function formatCents(cents: number | null | undefined): string {
    if (cents === null || cents === undefined) return "Not known";
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
    }).format(cents / 100);
}

export function formatDate(iso: string | null | undefined): string {
    if (!iso) return "Not recorded";
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return "Not recorded";
    return parsed.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

export const ROLE_LABELS: Record<FinanceOpsRole, string> = {
    accountant: "Accountant",
    manager: "Finance manager",
};

export const AGING_LABELS: Record<AgingBucket, string> = {
    "0-30": "Current",
    "31-60": "31–60 days",
    "61-90": "61–90 days",
    "90+": "Over 90 days",
};

export function agingRows(buckets: Record<AgingBucket, number>) {
    return AGING_BUCKETS.map((bucket) => ({
        bucket,
        label: AGING_LABELS[bucket],
        cents: buckets[bucket] ?? 0,
    }));
}

const WORK_STATUS_LABELS: Record<string, string> = {
    open: "Open",
    in_progress: "In progress",
    blocked: "Blocked",
    pending_approval: "Waiting for approval",
    done: "Done",
    waived: "Waived",
};

const CLOSE_STATUS_LABELS: Record<string, string> = {
    open: "Open",
    in_progress: "In progress",
    done: "Complete",
    waived: "Waived",
    closed: "Closed",
    reopened: "Reopened",
    closing: "Closing",
};

export function workStatusLabel(status: string): string {
    return WORK_STATUS_LABELS[status] ?? status.replace(/_/g, " ");
}

export function closeStatusLabel(status: string): string {
    return CLOSE_STATUS_LABELS[status] ?? status.replace(/_/g, " ");
}

export function kindLabel(kind: string): string {
    return kind
        .split("_")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
}

/** A work item is finished when nothing further is owed on it. */
export function isWorkFinished(item: WorkItemView): boolean {
    return item.status === "done" || item.status === "waived";
}

/** A close task is finished on the same rule. */
export function isCloseTaskFinished(task: CloseTaskView): boolean {
    return task.status === "done" || task.status === "waived";
}

/**
 * The actions a person may attempt on a work item, given its state.
 *
 * These mirror the server's policy so the screen does not offer a button the
 * backend will refuse. The server remains the authority; this only stops the
 * interface from inviting a rejection it could have predicted.
 */
export function availableWorkActions(
    item: WorkItemView,
    role: FinanceOpsRole,
    isAssignee: boolean
): { action: string; label: string; tone: "primary" | "ghost" }[] {
    const manager = role === "manager";
    const actions: { action: string; label: string; tone: "primary" | "ghost" }[] = [];

    switch (item.status) {
        case "open":
            actions.push({ action: "start", label: "Start", tone: "primary" });
            break;
        case "in_progress":
            if (item.requiresApproval) {
                actions.push({ action: "submit", label: "Submit for approval", tone: "primary" });
            } else {
                actions.push({ action: "complete", label: "Complete", tone: "primary" });
            }
            actions.push({ action: "block", label: "Block", tone: "ghost" });
            break;
        case "blocked":
            actions.push({ action: "unblock", label: "Unblock", tone: "primary" });
            break;
        case "pending_approval":
            if (manager && !isAssignee) {
                actions.push({ action: "approve", label: "Approve", tone: "primary" });
                actions.push({ action: "reject", label: "Reject", tone: "ghost" });
            }
            break;
        case "done":
        case "waived":
            if (manager) {
                actions.push({ action: "reopen", label: "Reopen", tone: "ghost" });
            }
            break;
        default:
            break;
    }

    if (manager && !isWorkFinished(item)) {
        actions.push({ action: "waive", label: "Waive", tone: "ghost" });
    }

    return actions;
}

/** Close-task actions available for the state and role. */
export function availableCloseTaskActions(
    task: CloseTaskView,
    role: FinanceOpsRole
): { action: string; label: string; tone: "primary" | "ghost" }[] {
    const manager = role === "manager";
    const actions: { action: string; label: string; tone: "primary" | "ghost" }[] = [];

    switch (task.status) {
        case "open":
            actions.push({ action: "start", label: "Start", tone: "primary" });
            break;
        case "in_progress":
            actions.push({ action: "complete", label: "Mark complete", tone: "primary" });
            break;
        case "done":
        case "waived":
            if (manager) {
                actions.push({ action: "reopen", label: "Reopen", tone: "ghost" });
            }
            break;
        default:
            break;
    }

    if (manager && !isCloseTaskFinished(task)) {
        actions.push({ action: "waive", label: "Waive", tone: "ghost" });
    }

    return actions;
}

/** YYYY-MM for the month containing the given date. */
export function periodLabelFor(date: Date): string {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
}

/** YYYY-MM for the most recent month that has fully ended. */
export function previousPeriodLabel(date: Date): string {
    const firstOfThisMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
    const lastMonth = new Date(firstOfThisMonth.getTime() - 86_400_000);
    return periodLabelFor(lastMonth);
}
