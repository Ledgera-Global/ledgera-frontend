"use client";
import Link from "next/link";
import { StatusPill } from "@/components/financeOps/primitives";
import { fetchAssignedCompanies } from "@/lib/financeOpsClient";
import { ROLE_LABELS, formatDate } from "@/lib/financeOpsDisplay";
import { useFinanceOps } from "@/lib/useFinanceOps";

import {
    Card,
    EmptyState,
    ErrorState,
    LoadingBlock,
    PageHeader,
} from "@/components/internal/ui";

/**
 * The caller's assigned companies.
 *
 * The backend returns only companies this employee is actively assigned to, so
 * an empty list is a true statement about access, not a failed query rendered
 * as an empty screen. Selecting a company opens its workbench; the backend
 * re-checks the assignment on every call.
 */
export default function FinanceOpsCompaniesPage() {
    const { data, error, loading, reload } = useFinanceOps(
        () => fetchAssignedCompanies(),
        []
    );

    const companies = data ?? [];

    return (
        <div>
            <PageHeader
                title="Financial operations"
                subtitle="The companies you are assigned to work. Every queue, close, and balance you see inside is scoped to that assignment; nothing here is a customer-facing figure."
            />

            <Card
                title="Assigned companies"
                subtitle={
                    companies.length > 0
                        ? `${companies.length} ${companies.length === 1 ? "company" : "companies"}`
                        : undefined
                }
            >
                {loading ? <LoadingBlock rows={3} /> : null}
                {error ? <ErrorState message={error} onRetry={reload} /> : null}
                {!loading && !error && companies.length === 0 ? (
                    <EmptyState
                        title="No companies assigned"
                        body="A finance manager assigns employees to companies. Until then, the workbench is closed rather than empty."
                    />
                ) : null}

                {companies.length > 0 ? (
                    <ul className="divide-y divide-white/5">
                        {companies.map((company) => (
                            <li key={company.companyId}>
                                <Link
                                    href={`/internal/finance-ops/${encodeURIComponent(company.companyId)}`}
                                    className="flex flex-col gap-3 px-2 py-4 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-white">
                                            {company.companyName}
                                        </p>
                                        <p className="mt-1 text-xs text-surface-400">
                                            Assigned {formatDate(company.assignedAt)}
                                        </p>
                                    </div>
                                    <div className="flex shrink-0 items-center gap-3">
                                        <StatusPill
                                            label={ROLE_LABELS[company.role]}
                                            tone="info"
                                        />
                                        <span className="text-xs font-medium text-brand-200">
                                            Open workbench
                                        </span>
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                ) : null}
            </Card>
        </div>
    );
}
