import { NextRequest } from "next/server";
import { handleApiReadModelPost } from "@/lib/backendProxy";
import type { SimulationReadModel } from "@/lib/types/decisions";

/**
 * POST /api/simulation/:companyId
 *
 * Canonical scenario replay. The backend answers 200 for both a replayed
 * scenario and a refusal, because a refusal is a legitimate answer. A malformed
 * request is 400. The status and body are preserved.
 *
 * This is a read model. It writes no facts and no relationships.
 */
export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ companyId: string }> }
) {
    const p = await params;
    return handleApiReadModelPost<SimulationReadModel>(
        req,
        p,
        `/simulation/${p.companyId}`,
        { timeoutMs: 20_000 }
    );
}
