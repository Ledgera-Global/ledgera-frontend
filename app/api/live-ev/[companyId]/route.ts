import { NextRequest } from "next/server";
import { handleApiDemo } from "@/lib/backendProxy";
import { DEFAULT_LIVE_EV } from "@/lib/data/defaults";
import type { LiveEvData } from "@/lib/types/acquisition";

/**
 * GET /api/live-ev/:companyId
 *
 * There is no `/live-ev` endpoint on the backend, and no engine behind one: a
 * live enterprise-value ticker needs a price feed this product does not yet
 * subscribe to. The route used to proxy to that non-existent path, so every
 * signed-in caller got a 502 after four seconds of waiting for a 404.
 *
 * It now answers with the bundled fixture, labelled `demo`, plus a notice
 * naming the missing capability. Timestamps are refreshed so the card does not
 * read as stale, but nothing here is presented as measured.
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ companyId: string }> }
) {
  const p = await params;

  const fresh: LiveEvData = {
    ...DEFAULT_LIVE_EV,
    lastUpdated: new Date().toISOString(),
    secondsSinceUpdate: Math.floor(Math.random() * 30) + 5,
    activity: DEFAULT_LIVE_EV.activity.map((a) => ({
      ...a,
      time: new Date(Date.now() - Math.random() * 86400000).toISOString(),
    })),
  };

  return handleApiDemo(
    req,
    p,
    fresh,
    "Live enterprise value needs a market data feed, which is not connected yet. These figures are an illustrative example."
  );
}
