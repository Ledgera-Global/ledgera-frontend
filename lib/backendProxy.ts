import { NextRequest, NextResponse } from "next/server";
import { resolveBackendUrl } from "./backendUrl";
import { readSessionToken } from "./sessionCookie";

import {
  applySecurityHeaders,
  checkRateLimit,
  isTokenVerifierConfigured,
  validateRequestOrigin,
  verifyApiToken,
} from "./security";

// The backend host is resolved per request by ./backendUrl. It used to be read
// once here with a `localhost` fallback, which in a serverless deployment is the
// function talking to itself: the fetch never connects, never fails, and hangs
// until the platform kills it. Resolving per request also means a corrected
// environment variable takes effect without touching module state.
//
// If the backend (e.g. Railway hobby tier) is cold-starting or down, fail fast rather
// than letting pages hang on a slow/unbounded fetch.
const BACKEND_FETCH_TIMEOUT_MS = 4000;

/**
 * Budget for a read the backend does real work for.
 *
 * The 4s default exists to stop a page hanging on a dead backend. It is not a
 * latency budget for the API itself: `GET /agents/:companyId/signals`
 * re-measures due outcomes and runs every agent, which takes about 6.5s on
 * production data. Applying the default there aborted a healthy request and
 * reported it as an upstream failure, so the screen was broken by the proxy
 * rather than by the backend.
 *
 * Endpoints that aggregate on request opt in to this explicitly, by name, so a
 * new route cannot inherit a long timeout by accident.
 */
export const HEAVY_READ_TIMEOUT_MS = 20000;

/**
 * Header used to make the provenance of every proxied response explicit.
 * "live" = data came from the backend; "demo" = bundled fixture data.
 * This exists so a silent fallback can never again be mistaken for real data.
 */
const DATA_SOURCE_HEADER = "X-Ledgera-Data-Source";

/**
 * Extracts the user's session token from the incoming Next.js request.
 *
 * Delegates to the shared resolver so this proxy and the workspace proxy cannot
 * disagree about where a session token lives. That disagreement was the bug:
 * both looked for a cookie nothing ever wrote, so the workspace answered 401
 * while this proxy silently served demo fixtures to signed-in customers.
 */
export function extractUserSessionToken(req: NextRequest): string | null {
  return readSessionToken(req);
}

/**
 * Validates that the requesting user has access to the specified companyId.
 * Users can only access their own company's data.
 */
function isCompanyAccessAuthorized(
  userCompanyId: string | undefined,
  requestedCompanyId: string
): boolean {
  if (!userCompanyId) return false;
  return userCompanyId === requestedCompanyId;
}

/**
 * An upstream refusal, carrying the status.
 *
 * The status used to live only inside the message string, which meant any
 * caller that needed to tell "no such record" apart from "the backend is
 * broken" had to pattern-match English. That is not a decision a HTTP status
 * should be recovered from, so it is carried as a field.
 */
export class BackendFetchError extends Error {
  readonly status: number;
  readonly body: string;

  constructor(status: number, body: string) {
    super(`Backend fetch failed (${status}): ${body}`);
    this.name = "BackendFetchError";
    this.status = status;
    this.body = body;
  }
}

/**
 * Fetch data from the Express backend.
 *
 * The caller's own validated session token is forwarded verbatim. The backend
 * verifies that token against the real user record (existence, `disabled`,
 * `tokenVersion`) and derives the tenant from it. The frontend never mints a
 * replacement identity for the user.
 */
export async function fetchFromBackend<T>(
  path: string,
  bearerToken: string,
  timeoutMs: number = BACKEND_FETCH_TIMEOUT_MS
): Promise<T> {
  const res = await fetch(`${resolveBackendUrl()}${path}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${bearerToken}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new BackendFetchError(res.status, text);
  }

  return res.json() as Promise<T>;
}

/**
 * Handle a proxied API GET request.
 *
 * SECURITY: Validates the requesting user's JWT and ensures they can only
 * access their own company's data.
 *
 * DATA INTEGRITY: An authenticated caller is never served demo data. If the
 * backend is unreachable the request fails loudly (502) instead of quietly
 * substituting fixtures, because presenting fabricated financial figures to a
 * logged-in customer is worse than showing an error. Demo data is returned only
 * to unauthenticated callers, purely as a public product preview.
 */
export async function handleApiGet<T>(
  req: NextRequest,
  params: { companyId: string },
  backendPath: string,
  demoData: T,
  options?: {
    treatNotFoundAsAbsent?: boolean;
    /** Override the default 4s budget for a read the backend works hard for. */
    timeoutMs?: number;
    /**
     * Refuse unauthenticated callers instead of serving `demoData`.
     *
     * Set this where the fixture is not a preview of a product but an
     * invention: an executive report is prose about this company's finances.
     * Serving a made-up one to a visitor, however clearly labelled, is a claim
     * about numbers nobody measured.
     */
    requiresAuth?: boolean;
    /**
     * Forward the backend's own 503 instead of reporting a 502.
     *
     * A 502 says "the service behind me did not answer". That is wrong when
     * the backend answered immediately and said, in its own words, that a
     * dependency it needs is not configured. The distinction matters to the
     * person reading it: "try again later" and "this was never switched on"
     * call for different actions, and only one of them is true.
     */
    passThroughUnavailable?: boolean;
    /**
     * Preserve a backend 404 for a record that does not exist.
     *
     * Most proxied reads treat a 404 as a broken upstream path and answer 502.
     * A record-specific read is different: the backend found the company and
     * answered that this case or intervention is not in it. Turning that into
     * 502 sends an operator looking for an outage that does not exist. Only a
     * JSON body with the backend's own error/detail fields is forwarded.
     */
    passThroughNotFound?: boolean;
  }
): Promise<
  NextResponse<T | { error: string; detail?: string } | { found: false; detail: string }>
> {
  const { companyId } = params;
  const headers = new Headers();
  applySecurityHeaders(headers);

  // ── Rate limiting ───────────────────────────────────────────────────
  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
  const rl = checkRateLimit(`${ip}:${backendPath}`, {
    limit: 60,
    windowSeconds: 15,
    prefix: "proxy",
  });
  if (!rl.allowed) {
    headers.set("Retry-After", String(Math.ceil((rl.resetAt - Date.now()) / 1000)));
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers });
  }

  // ── Origin validation for CSRF protection ───────────────────────────
  const originCheck = validateRequestOrigin(req);
  if (!originCheck.valid && req.method !== "GET") {
    return NextResponse.json(
      { error: originCheck.reason || "Request origin not allowed" },
      { status: 403, headers }
    );
  }

  // ── Validate the user's session token and companyId access ──────────
  //    This prevents privilege escalation: user A cannot request company B's data.
  const userToken = extractUserSessionToken(req);

  if (userToken) {
    // This check is a first pass, not the authority: the backend re-verifies
    // the same token against the live user record on every request. It only
    // runs when this deployment actually holds the shared secret. Without
    // JWT_SECRET we cannot tell a forged token from a legitimate one, and
    // refusing the caller would sign every customer out of their own
    // dashboard - so we defer to the backend, which still refuses anything it
    // does not accept. The company check is likewise only meaningful when the
    // token's own company is decodable.
    if (isTokenVerifierConfigured()) {
      const tokenValidation = verifyApiToken(userToken);
      if (!tokenValidation.valid) {
        return NextResponse.json(
          { error: "Invalid or expired session" },
          { status: 401, headers }
        );
      }

      if (
        tokenValidation.companyId &&
        !isCompanyAccessAuthorized(tokenValidation.companyId, companyId)
      ) {
        return NextResponse.json(
          { error: "Forbidden: you do not have access to this company's data" },
          { status: 403, headers }
        );
      }
    }
  } else {
    // Unauthenticated preview: serve fixtures, clearly labelled as such -
    // unless the fixture would be an invented claim about someone's finances.
    if (options?.requiresAuth === true) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401, headers });
    }
    headers.set(DATA_SOURCE_HEADER, "demo");
    return NextResponse.json(demoData, { headers });
  }

  // ── Authenticated: fetch real data, or fail loudly ──────────────────
  try {
    const data = await fetchFromBackend<T>(backendPath, userToken as string, options?.timeoutMs);
    headers.set(DATA_SOURCE_HEADER, "live");
    return NextResponse.json(data, { headers });
  } catch (err) {
    // An upstream 404 is "absent" only where the caller asked for that reading.
    // For most endpoints a 404 means the path is wrong and must stay an error;
    // for a record lookup it means no record exists yet, which a screen has to
    // be able to say without calling the read itself a failure. The label stays
    // `live`: the backend answered, and the answer was "nothing here".
    if (
      options?.treatNotFoundAsAbsent === true &&
      err instanceof BackendFetchError &&
      err.status === 404
    ) {
      headers.set(DATA_SOURCE_HEADER, "live");
      return NextResponse.json({ found: false, detail: err.body }, { headers });
    }

    // A backend that answered with 404 and a record-specific JSON reason has
    // answered the question correctly: this record is not in this company.
    // Turning that into 502 sends an operator looking for an outage that does
    // not exist. Keep the status and only the backend's own error/detail text.
    if (
      options?.passThroughNotFound === true &&
      err instanceof BackendFetchError &&
      err.status === 404
    ) {
      headers.set(DATA_SOURCE_HEADER, "live");

      let error = "Record not found";
      let detail: string | undefined;
      try {
        const parsed = JSON.parse(err.body) as { error?: string; detail?: string };
        if (typeof parsed.error === "string" && parsed.error.trim()) {
          error = parsed.error;
        }
        if (typeof parsed.detail === "string" && parsed.detail.trim()) {
          detail = parsed.detail;
        }
      } catch {
        // A non-JSON error page is not safe to forward; the 404 status stands.
      }

      return NextResponse.json(
        detail === undefined ? { error } : { error, detail },
        { status: 404, headers }
      );
    }

    // A backend that answered with 503 answered. Reporting that as 502 would
    // blame the network for a decision the service made and can explain.
    if (
      options?.passThroughUnavailable === true &&
      err instanceof BackendFetchError &&
      err.status === 503
    ) {
      headers.set(DATA_SOURCE_HEADER, "live");
      let detail: string | undefined;
      try {
        const parsed = JSON.parse(err.body) as { error?: string; detail?: string };
        detail = parsed.detail;
      } catch {
        // The body was not the JSON shape we expected; the status still stands.
      }
      return NextResponse.json(
        { error: "This report is not available yet.", detail },
        { status: 503, headers }
      );
    }

    console.error(`[backendProxy] ${backendPath} failed:`, (err as Error).message);
    return NextResponse.json(
      { error: "Upstream data temporarily unavailable" },
      { status: 502, headers }
    );
  }
}

/**
 * Serve a surface that has no backend endpoint at all.
 *
 * Two acquisition screens - live EV and multiple potential - were built against
 * backend routes that do not exist (`/live-ev`, `/multiple-potential` are not
 * mounted anywhere in the API). Proxying to them could only ever produce a 404,
 * which `handleApiGet` collapses into a 502, so a signed-in owner got
 * "Upstream data temporarily unavailable" on a page whose numbers were never
 * going to arrive.
 *
 * This handler says what is true instead of implying a backend is down. The
 * payload is the bundled fixture, the response is labelled `demo`, and it
 * carries a `notice` naming the missing capability - so no caller can mistake
 * it for measured data, and the screen can say why.
 *
 * It is not a fallback: nothing here is reached after a failed fetch. It is the
 * declared source of truth for a capability the backend does not provide yet.
 */
export async function handleApiDemo<T extends object>(
  req: NextRequest,
  params: { companyId: string },
  demoData: T,
  notice: string
): Promise<NextResponse<T & { notice: string } | { error: string }>> {
  const { companyId } = params;
  const headers = new Headers();
  applySecurityHeaders(headers);

  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
  const rl = checkRateLimit(`${ip}:demo:${companyId}`, {
    limit: 60,
    windowSeconds: 15,
    prefix: "proxy",
  });
  if (!rl.allowed) {
    headers.set("Retry-After", String(Math.ceil((rl.resetAt - Date.now()) / 1000)));
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers });
  }

  const userToken = extractUserSessionToken(req);

  // Authentication is still enforced: a demo fixture still names a company, and
  // handing one company's screen to a visitor who is signed in as another is a
  // disclosure problem even when the numbers are invented.
  if (!userToken) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401, headers });
  }

  if (isTokenVerifierConfigured()) {
    const tokenValidation = verifyApiToken(userToken);
    if (!tokenValidation.valid) {
      return NextResponse.json({ error: "Invalid or expired session" }, { status: 401, headers });
    }
    if (
      tokenValidation.companyId &&
      !isCompanyAccessAuthorized(tokenValidation.companyId, companyId)
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403, headers });
    }
  }

  headers.set(DATA_SOURCE_HEADER, "demo");
  return NextResponse.json({ ...demoData, notice }, { headers });
}

/**
 * Handle a proxied POST/PUT/DELETE request with body.
 * Includes the same security checks as handleApiGet.
 */
export async function handleApiMutation<T>(
  req: NextRequest,
  params: { companyId: string },
  backendPath: string,
  method: "POST" | "PUT" | "PATCH" | "DELETE" = "POST",
  options?: {
    /** Override the default 4s budget when the backend does real work. */
    timeoutMs?: number;
    /** Status to answer with when the upstream call fails. Defaults to 500. */
    failureStatus?: number;
    /** Text to answer with when the upstream call fails. */
    failureMessage?: string;
  }
): Promise<NextResponse<T | { error: string }>> {
  const { companyId } = params;
  const headers = new Headers();
  applySecurityHeaders(headers);

  // ── Rate limiting (stricter for mutations) ──────────────────────────
  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
  const rl = checkRateLimit(`${ip}:${backendPath}`, {
    limit: 20,
    windowSeconds: 15,
    prefix: "mutation",
  });
  if (!rl.allowed) {
    headers.set("Retry-After", String(Math.ceil((rl.resetAt - Date.now()) / 1000)));
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers });
  }

  // ── Origin validation (enforced for all mutations) ──────────────────
  const originCheck = validateRequestOrigin(req);
  if (!originCheck.valid) {
    return NextResponse.json(
      { error: originCheck.reason || "Request origin not allowed" },
      { status: 403, headers }
    );
  }

  // ── Token validation (mutations always require authentication) ──────
  const userToken = extractUserSessionToken(req);
  if (!userToken) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401, headers });
  }

  // Same reasoning as the GET path: a token must always be present, but the
  // local signature check only runs when this deployment can perform it. The
  // backend remains the gate that actually decides.
  if (isTokenVerifierConfigured()) {
    const tokenValidation = verifyApiToken(userToken);
    if (!tokenValidation.valid) {
      return NextResponse.json({ error: "Invalid or expired session" }, { status: 401, headers });
    }

    if (
      tokenValidation.companyId &&
      !isCompanyAccessAuthorized(tokenValidation.companyId, companyId)
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403, headers });
    }
  }

  // ── Execute mutation, forwarding the caller's own token ─────────────
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      body = {};
    }

    const res = await fetch(`${resolveBackendUrl()}${backendPath}`, {
      method,
      headers: {
        Authorization: `Bearer ${userToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(options?.timeoutMs ?? BACKEND_FETCH_TIMEOUT_MS),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Backend mutation failed (${res.status}): ${text}`);
    }

    const data = (await res.json()) as T;
    headers.set(DATA_SOURCE_HEADER, "live");
    return NextResponse.json(data, { status: res.status, headers });
  } catch (err) {
    console.error(`[backendProxy] ${method} ${backendPath} failed:`, err);
    return NextResponse.json(
      { error: options?.failureMessage ?? "Internal server error" },
      { status: options?.failureStatus ?? 500, headers }
    );
  }
}
/**
 * Handle a proxied Server-Sent Events request.
 *
 * This exists because `handleApiGet` cannot serve a stream: it buffers the
 * upstream body into JSON and applies a 4-second timeout, both of which would
 * break an event stream that is meant to stay open for up to half an hour.
 *
 * It is deliberately still part of this module rather than a standalone route
 * helper, so that "where does the session token come from" and "who is allowed
 * to read this company" have exactly one answer in this codebase.
 *
 * No timeout is applied to the upstream fetch. The backend closes the stream
 * itself after its maximum lifetime, and the caller's own abort signal is
 * forwarded so a browser that navigates away tears the upstream connection down
 * immediately rather than leaving it running until the next write fails.
 *
 * Unauthenticated callers are refused rather than served a fixture. A demo
 * event stream that never produces events would be indistinguishable from a
 * real one that is simply quiet, which is precisely the confusion this whole
 * layer is built to avoid.
 */
export async function handleApiStream(
  req: NextRequest,
  params: { companyId: string },
  backendPath: string
): Promise<Response> {
  const { companyId } = params;
  const headers = new Headers();
  applySecurityHeaders(headers);

  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";

  // Streams are limited far more tightly than reads: each one holds a database
  // cursor and a subscription on the backend, so a reconnect loop is expensive
  // in a way a repeated GET is not.
  const rl = checkRateLimit(`${ip}:${backendPath}`, {
    limit: 20,
    windowSeconds: 900,
    prefix: "stream",
  });
  if (!rl.allowed) {
    headers.set("Retry-After", String(Math.ceil((rl.resetAt - Date.now()) / 1000)));
    return NextResponse.json({ error: "Too many stream connections" }, { status: 429, headers });
  }

  const userToken = extractUserSessionToken(req);
  if (!userToken) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401, headers });
  }

  // As on the other paths, this check only runs when the deployment holds the
  // shared secret; the backend still verifies the token against the live user
  // record and derives the tenant from it.
  if (isTokenVerifierConfigured()) {
    const tokenValidation = verifyApiToken(userToken);
    if (!tokenValidation.valid) {
      return NextResponse.json({ error: "Invalid or expired session" }, { status: 401, headers });
    }
    if (
      tokenValidation.companyId &&
      !isCompanyAccessAuthorized(tokenValidation.companyId, companyId)
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403, headers });
    }
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${resolveBackendUrl()}${backendPath}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${userToken}`,
        Accept: "text/event-stream",
      },
      cache: "no-store",
      signal: req.signal,
    });
  } catch (err) {
    console.error(`[backendProxy] stream ${backendPath} failed:`, (err as Error).message);
    return NextResponse.json(
      { error: "Live stream temporarily unavailable" },
      { status: 502, headers }
    );
  }

  if (!upstream.ok || !upstream.body) {
    return NextResponse.json(
      { error: "Live stream unavailable", status: upstream.status },
      { status: 502, headers }
    );
  }

  const streamHeaders = new Headers(headers);
  streamHeaders.set("Content-Type", "text/event-stream");
  streamHeaders.set("Cache-Control", "no-cache, no-transform");
  streamHeaders.set("Connection", "keep-alive");
  // Tells any intermediary not to buffer, which would defeat the point of SSE.
  streamHeaders.set("X-Accel-Buffering", "no");
  streamHeaders.set(DATA_SOURCE_HEADER, "live");

  return new Response(upstream.body, { status: 200, headers: streamHeaders });
}
/**
 * A POST that is a read model, not a write.
 *
 * Scenario replay and decision reads are POSTs because they carry a request
 * body, but they mutate nothing. Their non-200 statuses are part of the answer:
 * 422 means an action is unregistered, 403 means it exceeds the actor's
 * authority, and 400 means the amount is invalid. Collapsing those into a
 * generic 500, as `handleApiMutation` deliberately does for writes, would hide
 * a legitimate refusal behind a fake outage.
 *
 * This helper applies the same origin, rate-limit, session and tenant checks as
 * every other proxy path, then returns the backend's own JSON body with its own
 * status. A transport failure still becomes a loud 502.
 */
export async function handleApiReadModelPost<T>(
  req: NextRequest,
  params: { companyId: string },
  backendPath: string,
  options?: { timeoutMs?: number }
): Promise<NextResponse<T | { error: string; detail?: string }>> {
  const { companyId } = params;
  const headers = new Headers();
  applySecurityHeaders(headers);

  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
  const rl = checkRateLimit(`${ip}:${backendPath}`, {
    limit: 60,
    windowSeconds: 15,
    prefix: "read-model",
  });
  if (!rl.allowed) {
    headers.set("Retry-After", String(Math.ceil((rl.resetAt - Date.now()) / 1000)));
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers });
  }

  const originCheck = validateRequestOrigin(req);
  if (!originCheck.valid) {
    return NextResponse.json(
      { error: originCheck.reason || "Request origin not allowed" },
      { status: 403, headers }
    );
  }

  const userToken = extractUserSessionToken(req);
  if (!userToken) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401, headers });
  }

  if (isTokenVerifierConfigured()) {
    const tokenValidation = verifyApiToken(userToken);
    if (!tokenValidation.valid) {
      return NextResponse.json(
        { error: "Invalid or expired session" },
        { status: 401, headers }
      );
    }
    if (
      tokenValidation.companyId &&
      !isCompanyAccessAuthorized(tokenValidation.companyId, companyId)
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403, headers });
    }
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${resolveBackendUrl()}${backendPath}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${userToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(options?.timeoutMs ?? BACKEND_FETCH_TIMEOUT_MS),
    });
  } catch (err) {
    console.error(`[backendProxy] read model ${backendPath} failed:`, (err as Error).message);
    return NextResponse.json(
      { error: "The backend did not respond." },
      { status: 502, headers }
    );
  }

  const payload = (await upstream.json().catch(() => null)) as
    | (T & { error?: string; detail?: string })
    | null;

  if (payload === null) {
    return NextResponse.json(
      { error: "The backend returned an unreadable response." },
      { status: 502, headers }
    );
  }

  headers.set(DATA_SOURCE_HEADER, "live");
  return NextResponse.json(payload, { status: upstream.status, headers });
}

/**
 * A mutation whose refusal text must reach the person who caused it.
 *
 * `handleApiMutation` deliberately collapses every upstream failure into a
 * generic 500, which is right for writes where the only useful answer is "it did
 * not save". It is wrong for a closure that a policy refused: the backend's
 * rejection names what the operator must do instead ("record the recovery
 * amount", "that attribution is directional"), and replacing that with a
 * generic error leaves them guessing.
 *
 * So this variant forwards the backend's status and its `detail` field, and
 * still applies the same origin, rate-limit and tenant checks as every other
 * mutation in this file. It never turns a refusal into a success.
 */
export async function handleApiMutationWithDetail<T>(
  req: NextRequest,
  params: { companyId: string },
  backendPath: string,
  method: "POST" | "PATCH" | "PUT" | "DELETE" = "PATCH"
): Promise<NextResponse<T | { error: string; detail?: string }>> {
  const { companyId } = params;
  const headers = new Headers();
  applySecurityHeaders(headers);

  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown";
  const rl = checkRateLimit(`${ip}:${backendPath}`, {
    limit: 20,
    windowSeconds: 15,
    prefix: "mutation",
  });
  if (!rl.allowed) {
    headers.set("Retry-After", String(Math.ceil((rl.resetAt - Date.now()) / 1000)));
    return NextResponse.json({ error: "Too many requests" }, { status: 429, headers });
  }

  const originCheck = validateRequestOrigin(req);
  if (!originCheck.valid) {
    return NextResponse.json(
      { error: originCheck.reason || "Request origin not allowed" },
      { status: 403, headers }
    );
  }

  const userToken = extractUserSessionToken(req);
  if (!userToken) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401, headers });
  }

  if (isTokenVerifierConfigured()) {
    const tokenValidation = verifyApiToken(userToken);
    if (!tokenValidation.valid) {
      return NextResponse.json({ error: "Invalid or expired session" }, { status: 401, headers });
    }
    if (
      tokenValidation.companyId &&
      !isCompanyAccessAuthorized(tokenValidation.companyId, companyId)
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403, headers });
    }
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  let res: Response;
  try {
    res = await fetch(`${resolveBackendUrl()}${backendPath}`, {
      method,
      headers: {
        Authorization: `Bearer ${userToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(BACKEND_FETCH_TIMEOUT_MS),
    });
  } catch (err) {
    console.error(`[backendProxy] ${method} ${backendPath} failed:`, (err as Error).message);
    return NextResponse.json(
      { error: "The backend did not respond." },
      { status: 502, headers }
    );
  }

  const payload = (await res.json().catch(() => null)) as
    | (T & { error?: string; detail?: string })
    | null;

  if (!res.ok) {
    // 4xx is the backend's own judgement and is passed through verbatim.
    // 5xx is passed through as a status but not as text: an internal error
    // message is not written for an operator to read.
    if (res.status >= 500) {
      console.error(`[backendProxy] ${method} ${backendPath} returned ${res.status}`);
      return NextResponse.json(
        { error: "The case could not be saved." },
        { status: 502, headers }
      );
    }
    return NextResponse.json(
      {
        error: payload?.error ?? "Request refused",
        detail: payload?.detail,
      },
      { status: res.status, headers }
    );
  }

  if (payload === null) {
    return NextResponse.json(
      { error: "The backend returned an unreadable response." },
      { status: 502, headers }
    );
  }

  headers.set(DATA_SOURCE_HEADER, "live");
  return NextResponse.json(payload, { status: res.status, headers });
}
