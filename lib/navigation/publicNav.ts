// Public site navigation taxonomy (docs/design-system.md §5.6).
// Every href here resolves to a route that exists under app/.
// Do not add an entry for a route that has not shipped.

export type NavItem = {
  label: string;
  href: string;
  description: string;
};

export type NavCategory = {
  label: string;
  href: string;
  summary: string;
  items: NavItem[];
};

export const PUBLIC_NAV: NavCategory[] = [
  {
    label: "Platform",
    href: "/analytics",
    summary: "The operating screens an owner runs the day on.",
    items: [
      {
        label: "Command center",
        href: "/analytics/command-center",
        description: "Cash, payroll coverage, and AR in one view.",
      },
      {
        label: "Engines",
        href: "/analytics/engines",
        description: "What each calculation does and what it needs.",
      },
      {
        label: "Live visibility",
        href: "/analytics/live",
        description: "Connection health and economic events as they land.",
      },
      {
        label: "Executive briefing",
        href: "/analytics/executive",
        description: "Priorities, alerts, and open decisions.",
      },
    ],
  },
  {
    label: "Financial intelligence",
    href: "/analytics/metric-standard",
    summary: "Definitions, evidence, and the trail behind every figure.",
    items: [
      {
        label: "Metric standard",
        href: "/analytics/metric-standard",
        description: "Published definitions and sealed snapshots.",
      },
      {
        label: "Data coverage",
        href: "/analytics/data-coverage",
        description: "Which systems are connected and what is missing.",
      },
      {
        label: "Value recovery",
        href: "/analytics/value-recovery",
        description: "Recoverable margin traced to specific jobs.",
      },
      {
        label: "Assurance cases",
        href: "/analytics/assurance-cases",
        description: "Findings with an owner, a due date, and an outcome.",
      },
      {
        label: "Intervention attribution",
        href: "/analytics/interventions",
        description: "What changed, and whether the change caused it.",
      },
    ],
  },
  {
    label: "Value and capital",
    href: "/analytics/value-growth",
    summary: "Enterprise value, capital structure, and readiness.",
    items: [
      {
        label: "Enterprise value",
        href: "/analytics/value-growth",
        description: "EBITDA quality and the drivers behind the multiple.",
      },
      {
        label: "Capital intelligence",
        href: "/analytics/capital",
        description: "Debt, covenants, and allocation decisions.",
      },
      {
        label: "Exit readiness",
        href: "/analytics/exit-readiness",
        description: "What a buyer will diligence, scored.",
      },
      {
        label: "Acquisition intelligence",
        href: "/analytics/acquisition-intelligence",
        description: "Normalized targets and post-close performance.",
      },
      {
        label: "Portfolio OS",
        href: "/analytics/portfolio-os",
        description: "Multi-company comparison and capital allocation.",
      },
    ],
  },
  {
    label: "Risk and lending",
    href: "/analytics/institutional-risk",
    summary: "What a lender or insurer needs to underwrite the business.",
    items: [
      {
        label: "Institutional risk",
        href: "/analytics/institutional-risk",
        description: "Debt dashboard, covenants, and executive risk signals.",
      },
      {
        label: "Lender readiness",
        href: "/analytics/lender-readiness",
        description: "Coverage, covenants, and the lender report.",
      },
      {
        label: "Corporate risk ledger",
        href: "/analytics/risk-ledger",
        description: "Exposures, policies, and open claims.",
      },
    ],
  },
  {
    label: "Network",
    href: "/analytics/benchmarks",
    summary: "Anonymized comparison across operators in the same trades.",
    items: [
      {
        label: "Benchmarks",
        href: "/analytics/benchmarks",
        description: "Cohort percentiles once the cohort floor is met.",
      },
      {
        label: "Portfolio",
        href: "/analytics/portfolio",
        description: "Rolled-up performance across operating companies.",
      },
      {
        label: "Marketing profit",
        href: "/analytics/marketing-profit",
        description: "Which spend produces margin, not just leads.",
      },
      {
        label: "Missed-call revenue",
        href: "/analytics/missed-calls",
        description: "Revenue lost to calls that never converted.",
      },
    ],
  },
  {
    label: "Company",
    href: "/about",
    summary: "Who builds Ledgera and how it operates.",
    items: [
      { label: "About", href: "/about", description: "The company and the thesis." },
      { label: "Pricing", href: "/pricing", description: "Plan structure and terms." },
      { label: "Integrations", href: "/integrations", description: "Connected systems, by real status." },
      { label: "Trust", href: "/trust", description: "Security, governance, and data handling." },
      { label: "Contact", href: "/contact", description: "Talk to the team." },
    ],
  },
];

export const PRIMARY_ACTIONS: NavItem[] = [
  { label: "Log in", href: "/login", description: "Sign in to your Ledgera workspace." },
  { label: "Request access", href: "/signup", description: "Start an implementation conversation." },
];
