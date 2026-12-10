import { NextRequest } from "next/server";
import { handleApiGet } from "@/lib/backendProxy";
import type { ValueRecoveryReport } from "@/lib/types/valueRecovery";

/**
 * GET /api/value-recovery/:companyId
 *
 * Proxies to the backend's /value-recovery/:companyId.
 *
 * `requiresAuth` is set because the placeholder below is deliberately empty.
 * Everywhere else an unauthenticated visitor gets a labelled demo fixture; that
 * would be wrong here, because this endpoint's whole subject is which dollars
 * are evidenced. A fixture showing plausible claimed and measured amounts would
 * be an invented claim about somebody's finances, so an anonymous caller is
 * refused instead and the empty report exists only to satisfy the signature.
 */
const EMPTY_REPORT: ValueRecoveryReport = {
  companyId: "",
  generatedAt: new Date(0).toISOString(),
  totals: {
    identifiedDollars: 0,
    identifiedCount: 0,
    approvedDollars: 0,
    approvedCount: 0,
    implementedExpectedDollars: 0,
    implementedClaimedDollars: 0,
    implementedCount: 0,
    measuredDollars: 0,
    measuredCount: 0,
    unmeasuredClaimDollars: 0,
    unmeasuredClaimCount: 0,
    declinedDollars: 0,
    declinedCount: 0,
  },
  byCategory: [],
  byAgent: [],
  byConfidence: [],
  measurementRate: null,
  measurementCoverage: 0,
  lines: [],
  caveats: [
    "No value recovery data was returned for this company, so every figure is zero.",
  ],
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ companyId: string }> }
) {
  const p = await params;
  return handleApiGet<ValueRecoveryReport>(
    req,
    p,
    `/value-recovery/${p.companyId}`,
    EMPTY_REPORT,
    { requiresAuth: true }
  );
}
