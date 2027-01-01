import { NextRequest } from "next/server";
import { handleApiDemo } from "@/lib/backendProxy";
import { DEFAULT_MULTIPLE_POTENTIAL } from "@/lib/data/defaults";

/**
 * GET /api/multiple-potential/:companyId
 *
 * The backend mounts no `/multiple-potential` route and has no engine for one -
 * a defensible exit multiple needs comparable transactions, which are not in
 * this product's data. Proxying to the absent path produced a guaranteed 404,
 * which surfaced to signed-in callers as a 502 "upstream unavailable".
 *
 * Served as a labelled fixture instead: `X-Ledgera-Data-Source: demo` and a
 * notice in the body, so the chart is understood as an illustration.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ companyId: string }> }
) {
  const p = await params;

  return handleApiDemo(
    req,
    p,
    DEFAULT_MULTIPLE_POTENTIAL,
    "A defensible exit multiple requires comparable transactions. None are loaded for this company, so these multiples are illustrative."
  );
}
