import { NextRequest } from "next/server";
import { handleApiGet } from "@/lib/backendProxy";
import { ONTOLOGY_DEMO } from "@/lib/data/institutionalDemo";
import type { OntologyReadModel } from "@/lib/types/institutional";

/**
 * GET /api/ontology/:companyId
 *
 * The institutional read model: facts, claims, relationships, observations and
 * the versions behind them. This proxy exposes the backend read only; it never
 * calls the relationship synchronizer, so rendering a page cannot create
 * evidence.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ companyId: string }> }
) {
  const p = await params;
  return handleApiGet<OntologyReadModel>(
    req,
    p,
    `/ontology/${p.companyId}`,
    ONTOLOGY_DEMO,
    { timeoutMs: 20_000, passThroughUnavailable: true }
  );
}
