/**
 * Public trust claims and the route that can be used to check each one.
 *
 * A claim without a destination is prose, so every operational claim carries a
 * `verifyHref`. Certification language is deliberately excluded: SOC 2 and
 * ISO 27001 remain roadmap items until an independent auditor says otherwise.
 */

export type TrustTone = "favorable" | "attention" | "unverified";

export interface TrustStatus {
  label: string;
  status: string;
  detail: string;
  tone: TrustTone;
  verifyHref: string;
  verifyLabel: string;
}

export interface TrustControl {
  text: string;
  verifyHref?: string;
  verifyLabel?: string;
}

export interface TrustControlGroup {
  category: string;
  items: TrustControl[];
}

export interface RoadmapStage {
  phase: string;
  title: string;
  detail: string;
}

export interface SecurityMilestone {
  date: string;
  category: string;
  title: string;
  detail: string;
}

export interface Commitment {
  month: string;
  title: string;
  detail: string;
}

export interface Subprocessor {
  name: string;
  role: string;
  region: string;
}

export const trustStatus: TrustStatus[] = [
  {
    label: "SOC 2",
    status: "In progress",
    detail:
      "Control environment under formalization. Targeting SOC 2 Type I, then Type II, as Ledgera pursues institutional customers. No report is claimed today.",
    tone: "attention",
    verifyHref: "/trust#compliance-roadmap",
    verifyLabel: "Read the compliance roadmap",
  },
  {
    label: "ISO 27001",
    status: "Planned",
    detail:
      "Roadmapped after SOC 2 Type II. Reuses the same control set to reduce effort. No certificate is claimed today.",
    tone: "unverified",
    verifyHref: "/trust#compliance-roadmap",
    verifyLabel: "Read the compliance roadmap",
  },
  {
    label: "Encryption in transit",
    status: "Active",
    detail:
      "TLS 1.2+ everywhere: customer traffic, API traffic, and database connections.",
    tone: "favorable",
    verifyHref: "/api/health",
    verifyLabel: "Check the live service endpoint",
  },
  {
    label: "Encryption at rest",
    status: "Active",
    detail:
      "Provider-level disk encryption plus AES-256-GCM application-layer encryption for integration credentials and tokens.",
    tone: "favorable",
    verifyHref: "/api/metric-standard/policy",
    verifyLabel: "Check the live read path",
  },
  {
    label: "Tenant isolation",
    status: "Active",
    detail:
      "Cross-tenant path and body access enforced in middleware and covered by automated tests. An authenticated read is scoped to one company.",
    tone: "favorable",
    verifyHref: "/analytics/institutional",
    verifyLabel: "Inspect company-scoped evidence",
  },
  {
    label: "Audit logging",
    status: "Active",
    detail:
      "Sensitive route access is logged per user, method, path, and company. The decision ledger adds a hash-linked record of authority and rationale.",
    tone: "favorable",
    verifyHref: "/analytics/institutional#decision-chain-heading",
    verifyLabel: "Inspect the decision chain",
  },
];

export const trustControls: TrustControlGroup[] = [
  {
    category: "Identity & access",
    items: [
      {
        text: "Authentication via Supabase GoTrue (JWKS-verified) with legacy signed-token fallback",
      },
      {
        text: "Role-based authorization and per-company tenant context",
        verifyHref: "/analytics/institutional#decision-chain-heading",
        verifyLabel: "View authority records",
      },
      { text: "MFA enforced on GitHub and admin access" },
      {
        text: "No production credentials in repositories - secret scanning gates every push",
      },
    ],
  },
  {
    category: "Application security",
    items: [
      { text: "CSP and COEP security headers via Helmet" },
      { text: "Global rate limiting plus strict limits on webhooks" },
      {
        text: "Webhook signature verification (Stripe, Twilio, Calendly, DocuSign)",
      },
      {
        text: "Dependency and secret scanning in CI (Gitleaks + npm audit)",
      },
    ],
  },
  {
    category: "Data protection",
    items: [
      {
        text: "Multi-tenant isolation with automated regression tests",
        verifyHref: "/analytics/institutional",
        verifyLabel: "Check the scoped read model",
      },
      {
        text: "Encrypted automated backups with tested restore procedure",
      },
      {
        text: "Encrypted storage of OAuth tokens and API credentials",
      },
      { text: "CORS allowlist enforcement in production" },
    ],
  },
  {
    category: "Observability",
    items: [
      { text: "Sentry error monitoring on backend and frontend" },
      {
        text: "Audit logging on sensitive routes",
        verifyHref: "/analytics/institutional#decision-chain-heading",
        verifyLabel: "Check the authorization record",
      },
      {
        text: "Application health checks and automatic restarts",
        verifyHref: "/api/health",
        verifyLabel: "Read service health",
      },
      {
        text: "Usage analytics without selling or renting customer data",
        verifyHref: "/privacy",
        verifyLabel: "Read the privacy policy",
      },
    ],
  },
];

export const roadmap: RoadmapStage[] = [
  {
    phase: "Now",
    title: "Secure MVP",
    detail:
      "Tenant isolation, encryption, rate limiting, audit logs, tested backups, secret scanning, and this Trust Center.",
  },
  {
    phase: "After first customers",
    title: "Procurement-driven hardening",
    detail:
      "Close gaps exposed by real security questionnaires. Formalize access reviews, staging parity, and control narratives.",
  },
  {
    phase: "Institutional",
    title: "SOC 2 Type I, then Type II",
    detail:
      "Continuous evidence collection via a compliance platform, independent auditor, annual penetration test, and workforce SSO.",
  },
  {
    phase: "Enterprise",
    title: "ISO 27001 & data residency",
    detail:
      "Regional data architectures (US/EU/CA), customer SSO, and advanced governance as institutional customers require.",
  },
];

// Append-only: each entry mirrors SECURITY_IMPROVEMENT_LOG.md, newest first.
export const securityJourney: SecurityMilestone[] = [
  {
    date: "2026-10-19",
    category: "Evidence",
    title: "Security evidence is generated, not typed",
    detail:
      "The access review, the migration record, and the route inventory are now produced by a tool that reads the live database and the deployed source, then writes the figures to disk alongside a manifest naming the database that answered. Anyone can re-run it against the same commit and the same database and get the same numbers, which is what makes the evidence worth relying on.",
  },
  {
    date: "2026-10-19",
    category: "Controls",
    title: "Every mounted route accounted for",
    detail:
      "Audited all 47 routers the API mounts: 40 require an authenticated identity and the remaining 7 are public by design, each with a written justification naming the control that replaces authentication (a verified Stripe signature, a verified SAML assertion, a verified OAuth state parameter, or the absence of tenant data). None are unreviewed, and automated checks now fail the build if a future endpoint ships without either a guard or a stated reason.",
  },
  {
    date: "2026-08-19",
    category: "Evidence program",
    title: "Operational security evidence program",
    detail:
      "Published six auditable procedures - access control, change management, vulnerability management, encryption & key management, data retention & deletion, and security monitoring - converting code-level controls into evidence-producing operations.",
  },
  {
    date: "2026-08-19",
    category: "Controls",
    title: "Secret hygiene hardening",
    detail:
      "Added repository-level protections that block credential files from ever being committed, closing a high-severity finding from the August security audit.",
  },
  {
    date: "2026-08-19",
    category: "Controls",
    title: "Secure Git access",
    detail:
      "Deployed secret scanning in CI (gitleaks) and npm audit gates, plus pre-commit and pre-push hooks, so every push is scanned for credentials and vulnerable dependencies.",
  },
  {
    date: "2026-08-19",
    category: "Controls",
    title: "Rate limiting and CI cleanup",
    detail:
      "Removed the duplicate global rate limiter and cleaned duplicated CI steps. A single enforced rate-limit posture (100 requests/15 min global, 10/15 min webhooks) is now in effect.",
  },
  {
    date: "2026-08-16",
    category: "Policy",
    title: "Incident response runbook",
    detail:
      "Published severity-classified incident response: SEV0-SEV3 definitions, containment and recovery phases, customer notification obligations, and a quarterly tabletop checklist.",
  },
  {
    date: "2026-08-16",
    category: "Policy",
    title: "Data map published",
    detail:
      "Documented every data class, its sensitivity and retention, all US-region storage locations, integration data flows, subprocessors, key inventory, and logs.",
  },
  {
    date: "2026-08-15",
    category: "Program",
    title: "Institutional security masterplan",
    detail:
      "Published the codebase-audited roadmap to institutional trust: tenant isolation, JWKS auth, AES-256-GCM credential encryption, tested backups, and a phased path to SOC 2 and ISO 27001.",
  },
];

export const upcomingCommitments: Commitment[] = [
  {
    month: "Q4 2026",
    title: "First formal quarterly reviews",
    detail:
      "Access, vulnerability, and retention reviews with incident response tabletop.",
  },
  {
    month: "H1 2027",
    title: "SOC 2 readiness assessment",
    detail:
      "Control narrative draft and gap analysis with an independent auditor.",
  },
  {
    month: "2027+",
    title: "SOC 2 Type I, then Type II",
    detail:
      "Independent examination after controls operate for 3-6 months.",
  },
  {
    month: "Future",
    title: "ISO 27001 & data residency",
    detail:
      "Regions, customer SSO, and advanced governance as customers require.",
  },
];

export const subprocessors: Subprocessor[] = [
  {
    name: "Vercel",
    role: "Frontend hosting & edge delivery",
    region: "US / Global edge",
  },
  { name: "Railway", role: "Backend hosting (US region)", region: "US" },
  {
    name: "Supabase",
    role: "Authentication & PostgreSQL database",
    region: "US",
  },
  {
    name: "Google Cloud / BigQuery",
    role: "Data warehouse for analytics",
    region: "US",
  },
  { name: "Stripe", role: "Billing & payment processing", region: "US" },
  { name: "Twilio", role: "Call tracking & messaging", region: "US" },
  { name: "Sentry", role: "Error monitoring", region: "US" },
  { name: "Calendly", role: "Scheduling", region: "US" },
];
