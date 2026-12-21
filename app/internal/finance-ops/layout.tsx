import WorkforceShell from "@/components/internal/WorkforceShell";
import type { ReactNode } from "react";

/**
 * The financial-operations workbench inherits the employee workspace frame.
 *
 * Access is enforced twice, independently of this file: `InternalGuard` asks
 * the server whether this account is Ledgera staff, and every backend
 * finance-ops route re-checks `isInternal` and then an active assignment to the
 * requested company. The layout only supplies the frame.
 */
export default function FinanceOpsLayout({ children }: { children: ReactNode }) {
    return <WorkforceShell>{children}</WorkforceShell>;
}
