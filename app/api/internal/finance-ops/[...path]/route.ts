import { NextRequest, NextResponse } from "next/server";
import { readSessionToken } from "@/lib/sessionCookie";

const BACKEND_URL = process.env.LEDGERA_BACKEND_URL || "http://localhost:4000";
const BACKEND_FETCH_TIMEOUT_MS = 8000;

/**
 * Proxy for the internal financial-operations workbench.
 *
 * Same contract as the employee-workspace proxy: forward the caller's own
 * session token, pass the path through, and return the backend's answer
 * unchanged. There is no fixture path. A customer who reaches this route is
 * refused by the backend's `requireInternal`, and a non-assigned employee is
 * refused by `requireFinanceOpsAssignment`; both refusals are passed through so
 * the workbench can say what actually happened.
 *
 * The workbench is internal. The customer's own financial position is a
 * separate route, `/api/finance-ops/my-finance`, because it is scoped by
 * tenant rather than by a staff assignment.
 */

type RouteContext = { params: Promise<{ path: string[] }> };

function backendUrl(req: NextRequest, segments: string[]): string {
    const path = segments.map(encodeURIComponent).join("/");
    const query = req.nextUrl.search;
    return `${BACKEND_URL}/finance-ops/${path}${query}`;
}

async function forward(
    req: NextRequest,
    context: RouteContext,
    method: "GET" | "POST" | "PATCH" | "DELETE"
): Promise<NextResponse> {
    const { path } = await context.params;
    const token = readSessionToken(req);

    if (!token) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let body: string | undefined;
    if (method !== "GET" && method !== "DELETE") {
        body = await req.text();
    }

    try {
        const res = await fetch(backendUrl(req, path), {
            method,
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body,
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
        console.error(
            `[internal-finance-ops] ${method} /${path.join("/")} failed:`,
            (err as Error).message
        );
        return NextResponse.json(
            { error: "The financial operations workbench is temporarily unavailable" },
            { status: 503 }
        );
    }
}

export async function GET(req: NextRequest, context: RouteContext) {
    return forward(req, context, "GET");
}

export async function POST(req: NextRequest, context: RouteContext) {
    return forward(req, context, "POST");
}

export async function PATCH(req: NextRequest, context: RouteContext) {
    return forward(req, context, "PATCH");
}

export async function DELETE(req: NextRequest, context: RouteContext) {
    return forward(req, context, "DELETE");
}
