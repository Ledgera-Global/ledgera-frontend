import { NextRequest } from "next/server";
import { handleApiGet, handleApiReadModelPost } from "@/lib/backendProxy";
import { DECISIONS_DEMO } from "@/lib/data/decisionsDemo";
import type { DecisionReadResponse } from "@/lib/types/decisions";

/**
 * GET  /api/decisions/:companyId  -> the institutional decision read model
 * POST /api/decisions/:companyId  -> the same model with a scenario and/or
 *                                    a dry-run action review
 *
 * Both are reads. The POST can return 400/403/422 when an action review is
 * refused, so this route preserves the backend status and body rather than
 * turning a refusal into a successful preview.
 */
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ companyId: string }> }
) {
    const p = await params;
    return handleApiGet<DecisionReadResponse>(
        req,
        p,
        `/decisions/${p.companyId}`,
        DECISIONS_DEMO
    );
}

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ companyId: string }> }
) {
    const p = await params;
    return handleApiReadModelPost<DecisionReadResponse>(
        req,
        p,
        `/decisions/${p.companyId}`,
        { timeoutMs: 20_000 }
    );
}
