import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";
import { GET as assuranceCaseGet } from "../app/api/assurance-cases/[companyId]/[caseId]/route";
import { GET as attributionGet } from "../app/api/interventions/[companyId]/[interventionId]/attribution/route";
import { handleApiGet } from "../lib/backendProxy";

/**
 * Route-level regression coverage for record-specific proxy 404s.
 *
 * The harness sets only the env this process needs, mocks the global fetch
 * (the backend), and calls the real route handlers. It proves:
 *
 *  - a backend 404 reaches the browser as 404, not a misleading 502;
 *  - the backend's own error/detail text is preserved, and labelled live;
 *  - a backend 500 is still 502 and never becomes "not found";
 *  - the default proxy behavior still maps an unexpected 404 to 502.
 *
 * It does not need a database, a Next server, or a test framework.
 */


process.env.BACKEND_URL = "http://backend.test";
process.env.JWT_SECRET = "proxy-test-secret-at-least-32-characters-long";



const COMPANY_ID = "11111111-1111-1111-1111-111111111111";
const RECORD_ID = "00000000-0000-0000-0000-000000000000";

function sessionToken(): string {
  return jwt.sign(
    { sub: "user-1", userId: "user-1", companyId: COMPANY_ID, email: "owner@example.com", role: "owner" },
    process.env.JWT_SECRET as string,
    { expiresIn: "1h" }
  );
}

function requestFor(path: string): NextRequest {
  const req = new NextRequest(`http://frontend.test${path}`, { method: "GET" });
  req.cookies.set("ledgera_token", sessionToken());
  return req;
}

function mockUpstream(status: number, body: unknown): void {
  globalThis.fetch = (async () =>
    new Response(typeof body === "string" ? body : JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    })) as typeof fetch;
}

let failed = 0;
async function check(name: string, run: () => Promise<void>): Promise<void> {
  try {
    await run();
    console.log(`  PASS ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`  FAIL ${name}`);
    console.error(error);
  }
}

async function json(response: Response): Promise<Record<string, unknown>> {
  return (await response.json()) as Record<string, unknown>;
}

const originalFetch = globalThis.fetch;

try {
  await check("assurance-case record 404 stays 404 and keeps backend text", async () => {
    mockUpstream(404, {
      error: "Assurance case not found",
      detail: "No case exists with this id.",
    });

    const response = await assuranceCaseGet(
      requestFor(`/api/assurance-cases/${COMPANY_ID}/${RECORD_ID}`),
      { params: Promise.resolve({ companyId: COMPANY_ID, caseId: RECORD_ID }) }
    );

    assert.equal(response.status, 404);
    assert.equal(response.headers.get("x-ledgera-data-source"), "live");
    assert.deepEqual(await json(response), {
      error: "Assurance case not found",
      detail: "No case exists with this id.",
    });
  });

  await check("intervention-attribution record 404 stays 404", async () => {
    mockUpstream(404, { error: "Attribution not found" });

    const response = await attributionGet(
      requestFor(`/api/interventions/${COMPANY_ID}/${RECORD_ID}/attribution`),
      { params: Promise.resolve({ companyId: COMPANY_ID, interventionId: RECORD_ID }) }
    );

    assert.equal(response.status, 404);
    assert.equal(response.headers.get("x-ledgera-data-source"), "live");
    assert.deepEqual(await json(response), { error: "Attribution not found" });
  });

  await check("a backend 500 does not become a 404", async () => {
    mockUpstream(500, { error: "database exploded" });

    const response = await assuranceCaseGet(
      requestFor(`/api/assurance-cases/${COMPANY_ID}/${RECORD_ID}`),
      { params: Promise.resolve({ companyId: COMPANY_ID, caseId: RECORD_ID }) }
    );

    assert.equal(response.status, 502);
    assert.deepEqual(await json(response), { error: "Upstream data temporarily unavailable" });
  });

  await check("a default proxy route still treats 404 as a broken upstream", async () => {
    mockUpstream(404, { error: "No such route" });

    const response = await handleApiGet<{ id: string }>(
      requestFor(`/api/some-collection/${COMPANY_ID}`),
      { companyId: COMPANY_ID },
      `/some-collection/${COMPANY_ID}`,
      { id: "demo" }
    );

    assert.equal(response.status, 502);
  });
} finally {
  globalThis.fetch = originalFetch;
}

if (failed > 0) {
  console.error(`\n${failed} proxy regression check(s) failed`);
  process.exit(1);
}
console.log("\nAll proxy record-404 checks passed");
