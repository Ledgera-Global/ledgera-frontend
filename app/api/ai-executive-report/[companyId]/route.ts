import { NextRequest } from "next/server";
import { handleApiGet } from "@/lib/backendProxy";

/**
 * The executive report is generated on the backend from this company's own
 * figures, so there is nothing here a fixture could honestly stand in for.
 *
 * There used to be one: a five-section narrative quoting $420K revenue, 22%
 * gross margin and a 16% EBITDA margin for "companyA". It was served to
 * unauthenticated callers as a product preview. Every one of those numbers was
 * invented, and a reader had no way to tell - the response carried no
 * provenance header on that path and the text read exactly like a real report.
 * That is the failure mode this codebase is built to prevent, so the fixture is
 * gone and the route requires a session.
 */
const NO_FIXTURE = {};

/**
 * No demo payload is passed to `handleApiGet` any more, so `requiresAuth`
 * refuses anonymous callers at the proxy instead of anything reaching them.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ companyId: string }> }
) {
  const { companyId } = await params;

  return handleApiGet(req, { companyId }, `/ai/executive-report/${companyId}`, NO_FIXTURE, {
    // Generation is bounded at 12s on the backend. The proxy's 4s default would
    // abort a call that is working exactly as designed and then report the
    // backend as broken, which is how this endpoint looked for weeks.
    timeoutMs: 15000,
    requiresAuth: true,
    // The backend answers 503 with a reason when the model provider is not
    // configured. Forward that, so the screen can say "not switched on yet"
    // rather than "the service is down".
    passThroughUnavailable: true,
  });
}
