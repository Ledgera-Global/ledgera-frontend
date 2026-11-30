import { NextRequest } from "next/server";
import { HEAVY_READ_TIMEOUT_MS, handleApiGet } from "@/lib/backendProxy";

const demoSignals = {
  companyId: "companyA",
  generatedAt: new Date().toISOString(),
  signals: [],
  summary: {
    totalOpen: 0,
    totalApproved: 0,
    totalImplemented: 0,
    totalEstimatedImpact: 0,
    totalRealizedImpact: 0,
  },
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ companyId: string }> }
) {
  const p = await params;
  // This route re-measures due outcomes and runs every agent before it answers:
  // ~6.5s on production data. The default 4s budget aborted a healthy request.
  return handleApiGet(req, p, `/agents/${p.companyId}/signals`, demoSignals, {
    timeoutMs: HEAVY_READ_TIMEOUT_MS,
  });
}
