"use client";
import { useParams } from "next/navigation";
import { useState } from "react";
import { StatusPill } from "@/components/financeOps/primitives";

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
    Select,
} from "@/components/internal/ui";
import {
    assignStaff,
    fetchAssignedCompanies,
    fetchAssignments,
    fetchStaff,
    revokeStaff,
} from "@/lib/financeOpsClient";
import { formatDate, ROLE_LABELS } from "@/lib/financeOpsDisplay";
import { useFinanceOps } from "@/lib/useFinanceOps";
import { FINANCE_OPS_ROLES } from "@/lib/types/financeOps";
import type { FinanceOpsRole } from "@/lib/types/financeOps";

/**
 * Who may work this company.
 *
 * Assignment is a manager power on the backend. This page only exposes it; the
 * server re-checks the caller's role on every grant and revoke.
 */
export default function AssignmentsPage() {
    const params = useParams<{ companyId: string }>();
    const companyId = params.companyId;
    const [userId, setUserId] = useState("");
    const [role, setRole] = useState<FinanceOpsRole>("accountant");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const assignment = useFinanceOps(
        async () => {
            const companies = await fetchAssignedCompanies();
            return companies.find((entry) => entry.companyId === companyId) ?? null;
        },
        [companyId]
    );

    const assignments = useFinanceOps(() => fetchAssignments(companyId), [companyId]);
    const staff = useFinanceOps(() => fetchStaff(), []);

    if (assignment.loading || assignments.loading || staff.loading) {
        return <LoadingBlock rows={5} />;
    }
    if (assignment.error) {
        return <ErrorState message={assignment.error} onRetry={assignment.reload} />;
    }
    if (assignments.error) {
        return <ErrorState message={assignments.error} onRetry={assignments.reload} />;
    }
    if (staff.error) {
        return <ErrorState message={staff.error} onRetry={staff.reload} />;
    }
    if (!assignment.data) {
        return (
            <EmptyState
                title="This company is not assigned to you"
                body="Ask a finance manager to assign you before opening its assignments."
            />
        );
    }

    const manager = assignment.data.role === "manager";
    const assignedIds = new Set((assignments.data ?? []).map((row) => row.userId));
    const available = (staff.data ?? []).filter(
        (person) => !assignedIds.has(person.userId)
    );

    async function grant() {
        if (!userId) {
            setError("Choose an employee to assign.");
            return;
        }
        setBusy(true);
        setError(null);
        try {
            await assignStaff(companyId, userId, role);
            setUserId("");
            assignments.reload();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not assign the employee.");
        } finally {
            setBusy(false);
        }
    }

    async function revoke(targetUserId: string) {
        setBusy(true);
        setError(null);
        try {
            await revokeStaff(companyId, targetUserId);
            assignments.reload();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not revoke the assignment.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div>
            <PageHeader
                title="Assignments"
                subtitle="The employees who may open this company's workbench. Every grant and revoke is recorded in the audit trail."
            />

            {error ? (
                <div className="mb-6">
                    <Notice tone="error">{error}</Notice>
                </div>
            ) : null}

            {manager ? (
                <Card
                    title="Assign an employee"
                    subtitle="Managers review and assign; accountants prepare."
                    className="mb-6"
                >
                    <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_16rem_auto] sm:items-end">
                        <Field label="Employee">
                            <Select
                                value={userId}
                                onChange={(event) => setUserId(event.target.value)}
                            >
                                <option value="">Select an employee</option>
                                {available.map((person) => (
                                    <option key={person.userId} value={person.userId}>
                                        {person.name} · {person.email}
                                    </option>
                                ))}
                            </Select>
                        </Field>

                        <Field label="Role">
                            <Select
                                value={role}
                                onChange={(event) =>
                                    setRole(event.target.value as FinanceOpsRole)
                                }
                            >
                                {FINANCE_OPS_ROLES.map((value) => (
                                    <option key={value} value={value}>
                                        {ROLE_LABELS[value]}
                                    </option>
                                ))}
                            </Select>
                        </Field>

                        <PrimaryButton
                            type="button"
                            onClick={() => void grant()}
                            disabled={busy || available.length === 0}
                        >
                            {busy ? "Saving…" : "Assign"}
                        </PrimaryButton>
                    </div>
                </Card>
            ) : null}

            <Card title="Current assignments">
                {(assignments.data ?? []).length === 0 ? (
                    <EmptyState
                        title="Nobody is assigned"
                        body="Only a finance manager can grant the first assignment."
                    />
                ) : (
                    <ul className="divide-y divide-white/5">
                        {(assignments.data ?? []).map((row) => (
                            <li
                                key={row.userId}
                                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-white">
                                        {row.staffName}
                                    </p>
                                    <p className="mt-0.5 text-xs text-surface-400">
                                        {row.staffEmail} · assigned {formatDate(row.assignedAt)}
                                    </p>
                                </div>
                                <div className="flex shrink-0 items-center gap-3">
                                    <StatusPill label={ROLE_LABELS[row.role]} tone="info" />
                                    {manager ? (
                                        <GhostButton
                                            type="button"
                                            onClick={() => void revoke(row.userId)}
                                            disabled={busy}
                                        >
                                            Revoke
                                        </GhostButton>
                                    ) : null}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
        </div>
    );
}
