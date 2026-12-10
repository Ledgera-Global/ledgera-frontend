import { NextRequest } from "next/server";
import { handleApiGet, handleApiMutationWithDetail } from "@/lib/backendProxy";

import type {
  ConsentDecision,
  ParticipationConsent,
} from "@/lib/types/benchmarkConsent";

/**
 * GET  /api/benchmarks/:companyId/consent  → standing, terms, full history
 * POST /api/benchmarks/:companyId/consent  → append a decision
 *
 * The GET refuses unauthenticated callers rather than serving a fixture. Every
 * other surface in this app can fall back to demo data because the fixture is a
 * preview of a product; this one cannot, because "not participating" is a
 * statement about what this specific company did or did not agree to. Inventing
 * that statement, even a default one, would put words in a customer's mouth on
 * the one screen whose entire purpose is to record their words accurately.
 *
 * The POST uses the detail-forwarding mutation helper. A rejected consent write
 * is a sentence written for the operator, and a generic "not saved" would leave
 * them with no idea what to do next.
 */

const NOTHING_TO_SHOW: ParticipationConsent = {
  scope: "benchmark_participation",
  currentPolicyVersion: "unavailable",
  participating: false,
  decidedAt: null,
  policyVersion: null,
  staleConsent: false,
  statement:
    "The analytics service did not respond, so this company's participation record could not be read. Nothing is assumed about whether it participates.",
  terms: [],
  history: [],
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ companyId: string }> }
) {
  const p = await params;
  return handleApiGet<ParticipationConsent>(
    req,
    p,
    `/benchmarks/${p.companyId}/consent`,
    NOTHING_TO_SHOW,
    { requiresAuth: true }
  );
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ companyId: string }> }
) {
  const p = await params;
  return handleApiMutationWithDetail<ConsentDecision>(
    req,
    p,
    `/benchmarks/${p.companyId}/consent`,
    "POST"
  );
}
