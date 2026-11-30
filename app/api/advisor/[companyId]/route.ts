import { NextRequest } from "next/server";
import { HEAVY_READ_TIMEOUT_MS, handleApiMutation } from "@/lib/backendProxy";

/**
 * The AI business advisor.
 *
 * The backend answers this at POST /advisor/:companyId. It reads the company's
 * own figures, so it takes 1.5-2s and occasionally longer when the underlying
 * metrics are cold.
 *
 * This route used to do something worse than fail. When the proxied call did not
 * return cleanly - most often because the shared 4s budget aborted a request
 * that was still working - it answered 200 with a canned paragraph beginning
 * "Based on your demo data". A signed-in owner asking whether to hire another
 * technician received invented advice presented as the answer, with nothing in
 * the response saying it was a fixture. There is no situation in which that is
 * the better outcome: advice about headcount is exactly the kind of answer that
 * should fail loudly rather than be fabricated.
 *
 * So the demo answer is gone from this path entirely. The request is proxied
 * with a budget that matches the work, and a failure is reported as a 502 with
 * a message saying the advisor is unavailable. The only fixture left in this
 * codebase is served by `handleApiDemo`, which labels itself as such, and the
 * advisor is not one of those surfaces - the backend really does provide it.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ companyId: string }> }
) {
  const p = await params;
  return handleApiMutation(req, p, `/advisor/${p.companyId}`, "POST", {
    timeoutMs: HEAVY_READ_TIMEOUT_MS,
    failureStatus: 502,
    failureMessage: "The advisor is unavailable right now. Please try again shortly.",
  });
}
