import type {
    AssignedCompany,
    AssignmentView,
    AuditEventView,
    ClosePeriodView,
    CloseTaskAction,
    CustomerFinanceView,
    FinanceOpsRole,
    OperationsOverview,
    StaffMember,
    WorkAction,
    WorkItemView,
} from "./types/financeOps";

/**
 * Client for the financial operations API.
 *
 * Every call throws on failure. The workbench must never render an empty queue
 * or a zeroed financial position because the backend was unreachable — an
 * operator reading "no work open" has to be able to trust it.
 */

export class FinanceOpsApiError extends Error {
    constructor(
        public readonly status: number,
        message: string
    ) {
        super(message);
        this.name = "FinanceOpsApiError";
    }
}

const INTERNAL_BASE = "/api/internal/finance-ops";
const CUSTOMER_BASE = "/api/finance-ops";

interface RequestOptions {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
}

async function errorMessage(res: Response): Promise<string> {
    try {
        const parsed = (await res.json()) as { error?: unknown };
        if (typeof parsed.error === "string" && parsed.error.trim()) {
            return parsed.error;
        }
    } catch {
        // Non-JSON body: fall through to the status-derived message.
    }

    if (res.status === 401) return "Your session has expired. Sign in again.";
    if (res.status === 403) {
        return "Only a finance manager may make that change.";
    }
    if (res.status === 404) {
        return "This company is not assigned to you.";
    }
    if (res.status === 503) {
        return "The financial operations workbench is temporarily unavailable.";
    }
    return `Request failed (${res.status}).`;
}

async function request<T>(url: string, options: RequestOptions = {}): Promise<T> {
    const { method = "GET", body } = options;

    let res: Response;
    try {
        res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: body === undefined ? undefined : JSON.stringify(body),
            cache: "no-store",
        });
    } catch {
        throw new FinanceOpsApiError(0, "Could not reach the workbench.");
    }

    if (!res.ok) {
        throw new FinanceOpsApiError(res.status, await errorMessage(res));
    }

    try {
        return (await res.json()) as T;
    } catch {
        throw new FinanceOpsApiError(
            res.status,
            "The workbench returned an unreadable response."
        );
    }
}

// ─── Customer-facing ──────────────────────────────────────────────────────

/** The customer's own financial position. No internal assignment required. */
export async function fetchMyFinance(): Promise<CustomerFinanceView> {
    return request<CustomerFinanceView>(`${CUSTOMER_BASE}/my-finance`);
}

// ─── Internal workbench ──────────────────────────────────────────────────

export async function fetchAssignedCompanies(): Promise<AssignedCompany[]> {
    const body = await request<{ companies: AssignedCompany[] }>(
        `${INTERNAL_BASE}/companies`
    );
    return body.companies;
}

export async function fetchStaff(): Promise<StaffMember[]> {
    const body = await request<{ staff: StaffMember[] }>(`${INTERNAL_BASE}/staff`);
    return body.staff;
}

export async function fetchOverview(companyId: string): Promise<OperationsOverview> {
    return request<OperationsOverview>(
        `${INTERNAL_BASE}/companies/${encodeURIComponent(companyId)}/overview`
    );
}

export async function fetchAssignments(companyId: string): Promise<AssignmentView[]> {
    const body = await request<{ assignments: AssignmentView[] }>(
        `${INTERNAL_BASE}/companies/${encodeURIComponent(companyId)}/assignments`
    );
    return body.assignments;
}

export async function assignStaff(
    companyId: string,
    userId: string,
    role: FinanceOpsRole
): Promise<void> {
    await request(`${INTERNAL_BASE}/companies/${encodeURIComponent(companyId)}/assignments`, {
        method: "POST",
        body: { userId, role },
    });
}

export async function revokeStaff(companyId: string, userId: string): Promise<void> {
    await request(
        `${INTERNAL_BASE}/companies/${encodeURIComponent(companyId)}/assignments/${encodeURIComponent(userId)}`,
        { method: "DELETE" }
    );
}

export async function fetchWorkItems(
    companyId: string,
    options: { includeClosed?: boolean } = {}
): Promise<WorkItemView[]> {
    const query = options.includeClosed ? "?includeClosed=true" : "";
    const body = await request<{ items: WorkItemView[] }>(
        `${INTERNAL_BASE}/companies/${encodeURIComponent(companyId)}/work-items${query}`
    );
    return body.items;
}

export async function createWorkItem(
    companyId: string,
    input: {
        kind: string;
        title: string;
        detail?: string | null;
        amountCents?: number | null;
        dueAt?: string | null;
        requiresApproval?: boolean;
        notes?: string | null;
    }
): Promise<WorkItemView> {
    return request<WorkItemView>(
        `${INTERNAL_BASE}/companies/${encodeURIComponent(companyId)}/work-items`,
        { method: "POST", body: input }
    );
}

export async function actOnWorkItem(
    companyId: string,
    itemId: string,
    action: WorkAction,
    input: { note?: string | null; resolutionNote?: string | null; evidenceUri?: string | null }
): Promise<WorkItemView> {
    return request<WorkItemView>(
        `${INTERNAL_BASE}/companies/${encodeURIComponent(companyId)}/work-items/${encodeURIComponent(itemId)}/actions`,
        { method: "POST", body: { action, ...input } }
    );
}

export async function fetchClosePeriod(
    companyId: string,
    period: string
): Promise<ClosePeriodView | null> {
    const body = await request<{ close: ClosePeriodView | null }>(
        `${INTERNAL_BASE}/companies/${encodeURIComponent(companyId)}/close?period=${encodeURIComponent(period)}`
    );
    return body.close;
}

export async function openClosePeriod(
    companyId: string,
    periodLabel: string
): Promise<ClosePeriodView> {
    return request<ClosePeriodView>(
        `${INTERNAL_BASE}/companies/${encodeURIComponent(companyId)}/close`,
        { method: "POST", body: { periodLabel } }
    );
}

export async function actOnCloseTask(
    companyId: string,
    periodId: string,
    taskId: string,
    action: CloseTaskAction,
    input: { note?: string | null; evidenceUri?: string | null }
): Promise<ClosePeriodView> {
    return request<ClosePeriodView>(
        `${INTERNAL_BASE}/companies/${encodeURIComponent(companyId)}/close/${encodeURIComponent(periodId)}/tasks/${encodeURIComponent(taskId)}/actions`,
        { method: "POST", body: { action, ...input } }
    );
}

export async function closePeriod(
    companyId: string,
    periodId: string
): Promise<ClosePeriodView> {
    return request<ClosePeriodView>(
        `${INTERNAL_BASE}/companies/${encodeURIComponent(companyId)}/close/${encodeURIComponent(periodId)}/close`,
        { method: "POST" }
    );
}

export async function reopenPeriod(
    companyId: string,
    periodId: string,
    reason: string
): Promise<ClosePeriodView> {
    return request<ClosePeriodView>(
        `${INTERNAL_BASE}/companies/${encodeURIComponent(companyId)}/close/${encodeURIComponent(periodId)}/reopen`,
        { method: "POST", body: { reason } }
    );
}

export async function fetchAuditTrail(
    companyId: string,
    limit = 100
): Promise<AuditEventView[]> {
    const body = await request<{ events: AuditEventView[] }>(
        `${INTERNAL_BASE}/companies/${encodeURIComponent(companyId)}/audit?limit=${limit}`
    );
    return body.events;
}
