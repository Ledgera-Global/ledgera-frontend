import { NextRequest } from "next/server";
import { handleApiGet } from "@/lib/backendProxy";
import { DECISION_CHAIN_DEMO } from "@/lib/data/institutionalDemo";
import type { DecisionChainRead } from "@/lib/types/institutional";

/**
 * GET /api/governance/:companyId/decisions
 *
 * The authorization record chain and its integrity verdict. The backend
 * recomputes the chain from stored records; this proxy only exposes the read
 * and never appends a decision.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ companyId: string }> }
) {
  const p = await params;
  return handleApiGet<DecisionChainRead>(
    req,
    p,
    `/governance/${p.companyId}/decisions`,
    DECISION_CHAIN_DEMO,
    { timeoutMs: 20_000, passThroughUnavailable: true }
  );
}
