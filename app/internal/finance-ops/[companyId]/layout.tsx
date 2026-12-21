"use client";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import type { ReactNode } from "react";

const TABS = [
    { segment: "", label: "Overview" },
    { segment: "work", label: "Work queue" },
    { segment: "close", label: "Monthly close" },
    { segment: "assignments", label: "Assignments" },
    { segment: "audit", label: "Audit trail" },
];

/**
 * The per-company workbench frame.
 *
 * The companyId comes from the route and is only a selector. Every request the
 * child pages make re-resolves the caller's assignment on the backend, so a
 * hand-edited URL to another company answers 404 rather than rendering.
 */
export default function CompanyWorkbenchLayout({ children }: { children: ReactNode }) {
    const params = useParams<{ companyId: string }>();
    const pathname = usePathname();
    const companyId = params.companyId;
    const base = `/internal/finance-ops/${encodeURIComponent(companyId)}`;

    return (
        <div>
            <div className="mb-6 border-b border-white/5">
                <div className="flex flex-wrap gap-1">
                    {TABS.map((tab) => {
                        const href = tab.segment ? `${base}/${tab.segment}` : base;
                        const active = tab.segment
                            ? pathname === href || pathname.startsWith(`${href}/`)
                            : pathname === base;
                        return (
                            <Link
                                key={tab.label}
                                href={href}
                                aria-current={active ? "page" : undefined}
                                className={`rounded-t-xl border-b-2 px-4 py-2.5 text-sm transition-colors ${
                                    active
                                        ? "border-brand-400 text-white"
                                        : "border-transparent text-surface-400 hover:text-surface-100"
                                }`}
                            >
                                {tab.label}
                            </Link>
                        );
                    })}
                </div>
            </div>
            {children}
        </div>
    );
}
