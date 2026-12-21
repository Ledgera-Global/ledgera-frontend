import { NextRequest, NextResponse } from "next/server";
import { readSessionToken } from "@/lib/sessionCookie";

const BACKEND_URL = process.env.LEDGERA_BACKEND_URL || "http://localhost:4000";
const BACKEND_FETCH_TIMEOUT_MS = 8000;

/**
 * The customer's own financial position.
 *
 * This is deliberately not under `/api/internal/finance-ops`. It is scoped by
 * the caller's authenticated tenant on the backend, not by an internal staff
 * assignment, so a customer can read it without a Ledgera employee having been
 * assigned to their company. There is no fixture fallback: an authenticated
 * caller either gets their measured position or an explicit failure.
 */
export async function GET(req: NextRequest) {
    const token = readSessionToken(req);
    if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const res = await fetch(`${BACKEND_URL}/finance-ops/my-finance`, {
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            cache: "no-store",
            signal: AbortSignal.timeout(BACKEND_FETCH_TIMEOUT_MS),
        });

        const text = await res.text();
        return new NextResponse(text, {
            status: res.status,
            headers: {
                "Content-Type": res.headers.get("content-type") ?? "application/json",
                "Cache-Control": "no-store",
            },
        });
    } catch (err) {
        console.error("[finance-ops] my-finance failed:", (err as Error).message);
        return NextResponse.json(
            { error: "Your financial position is temporarily unavailable" },
            { status: 503 }
        );
    }
}
