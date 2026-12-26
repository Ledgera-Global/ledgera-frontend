// Homepage content (docs/design-system.md §6.1). Copy and figures live here so
// the composition stays readable and every illustrative value is declared in
// one place. Every href resolves to a route that exists under app/.

export type OverviewMetric = {
    eyebrow: string;
    value: string;
    delta: { tone: "favorable" | "unfavorable" | "attention" | "info" | "unverified"; label: string };
    footnote: string;
};

export type OverviewView = {
    id: string;
    label: string;
    statement: string;
    metrics: OverviewMetric[];
};

export const OVERVIEW_VIEWS: OverviewView[] = [
    {
        id: "cash",
        label: "Cash",
        statement:
            "Payroll is covered, receivables are ageing, and the next 13 weeks are funded without new debt.",
        metrics: [
            {
                eyebrow: "Cash runway",
                value: "14 months",
                delta: { tone: "favorable", label: "Up 2 months vs. last quarter" },
                footnote: "Illustrative. Trailing operating burn at the current run rate.",
            },
            {
                eyebrow: "Payroll coverage",
                value: "6.2 weeks",
                delta: { tone: "favorable", label: "Above the 4-week floor" },
                footnote: "Illustrative. Cash and committed receipts against scheduled payroll.",
            },
            {
                eyebrow: "Receivables over 60 days",
                value: "$412K",
                delta: { tone: "unfavorable", label: "Up $86K in 30 days" },
                footnote: "Illustrative. Invoiced and not collected by due date.",
            },
        ],
    },
    {
        id: "margin",
        label: "Margin",
        statement:
            "Gross margin is holding, but two job types are carrying the decline and one branch is dragging it.",
        metrics: [
            {
                eyebrow: "Gross margin",
                value: "41.2%",
                delta: { tone: "unfavorable", label: "Down 1.8 points YoY" },
                footnote: "Illustrative. Revenue less direct labour, materials, and warranty.",
            },
            {
                eyebrow: "Recoverable leakage",
                value: "$184K",
                delta: { tone: "attention", label: "Traced to 37 jobs" },
                footnote: "Illustrative. Underbilling, unapproved change orders, unused parts.",
            },
            {
                eyebrow: "Callback cost",
                value: "$71K",
                delta: { tone: "unfavorable", label: "Up 12% versus prior period" },
                footnote: "Illustrative. Warranty labour and truck rolls on repeated visits.",
            },
        ],
    },
    {
        id: "value",
        label: "Enterprise value",
        statement:
            "Earnings quality supports a higher multiple than the market is currently paying for this profile.",
        metrics: [
            {
                eyebrow: "Adjusted EBITDA",
                value: "$2.41M",
                delta: { tone: "favorable", label: "Add-backs documented" },
                footnote: "Illustrative. Owner compensation normalised; one-off items evidenced.",
            },
            {
                eyebrow: "Multiple range",
                value: "5.2x – 6.4x",
                delta: { tone: "info", label: "Based on cohort comparables" },
                footnote: "Illustrative. Range widens if recurring mix improves.",
            },
            {
                eyebrow: "Exit readiness",
                value: "68 / 100",
                delta: { tone: "attention", label: "Three diligence gaps open" },
                footnote: "Illustrative. Scored across the dimensions a buyer diligences.",
            },
        ],
    },
];

export type Outcome = {
    eyebrow: string;
    title: string;
    body: string;
    proof: string;
    href: string;
    linkLabel: string;
};

export const ECONOMIC_OUTCOMES: Outcome[] = [
    {
        eyebrow: "Outcome one",
        title: "Financial control",
        body: "One reconciled record of cash, receivables, and payroll coverage. You stop learning about a bad month from the accountant and start seeing it while there is still time to act.",
        proof: "Every figure carries its source system, period, and reconciliation status.",
        href: "/analytics/command-center",
        linkLabel: "See the command center",
    },
    {
        eyebrow: "Outcome two",
        title: "Profitability",
        body: "Margin is attributed to the job, the technician, and the branch that produced it. Leakage is named, valued, and assigned rather than averaged away.",
        proof: "Findings become cases with an owner, a due date, and a measured outcome.",
        href: "/analytics/value-recovery",
        linkLabel: "See value recovery",
    },
    {
        eyebrow: "Outcome three",
        title: "Enterprise value",
        body: "Earnings are normalised on a published standard, so the multiple a buyer or lender applies is argued from evidence rather than from a spreadsheet.",
        proof: "Definitions, adjustments, and snapshots are sealed and inspectable.",
        href: "/analytics/value-growth",
        linkLabel: "See enterprise value",
    },
];

export type DemoStation = {
    label: string;
    question: string;
    answer: string;
    href: string;
    linkLabel: string;
};

export const DEMO_STATIONS: DemoStation[] = [
    {
        label: "Morning",
        question: "Can I cover payroll and still fund the truck I need?",
        answer:
            "Payroll coverage, committed receipts, and cash runway on one screen, with the weeks of cover stated plainly.",
        href: "/analytics/command-center",
        linkLabel: "Open the command center",
    },
    {
        label: "Mid-month",
        question: "Which jobs are quietly losing money?",
        answer:
            "Underbilling, unapproved change orders, and unused parts traced to specific jobs, valued, and assigned to an owner.",
        href: "/analytics/value-recovery",
        linkLabel: "Open value recovery",
    },
    {
        label: "Quarter end",
        question: "What is this business worth and what would lift it?",
        answer:
            "Normalised EBITDA, the drivers behind the multiple, and the actions that move it, each with an evidence trail.",
        href: "/analytics/exit-readiness",
        linkLabel: "Open exit readiness",
    },
    {
        label: "Before a lender call",
        question: "Can we support the covenant we just signed?",
        answer:
            "Coverage, covenant headroom, and a lender report assembled from the same reconciled record the owner runs on.",
        href: "/analytics/lender-readiness",
        linkLabel: "Open lender readiness",
    },
];

export type Capability = {
    name: string;
    body: string;
    href: string;
};

export const FINANCIAL_CAPABILITIES: Capability[] = [
    {
        name: "Metric standard",
        body: "Published definitions and sealed snapshots, so two people cannot read the same number two ways.",
        href: "/analytics/metric-standard",
    },
    {
        name: "Data coverage",
        body: "Which systems are connected, what each one supplies, and what is still missing.",
        href: "/analytics/data-coverage",
    },
    {
        name: "Live visibility",
        body: "Connection health and economic events as they land, not the morning after.",
        href: "/analytics/live",
    },
    {
        name: "Intervention attribution",
        body: "What changed, and whether the change you made actually caused it.",
        href: "/analytics/interventions",
    },
    {
        name: "Assurance cases",
        body: "Findings held open until an owner resolves them and the outcome is verified.",
        href: "/analytics/assurance-cases",
    },
    {
        name: "Corporate risk ledger",
        body: "Exposures, policies, and open claims in one register a lender or insurer can read.",
        href: "/analytics/risk-ledger",
    },
];

export type Persona = {
    title: string;
    tagline: string;
    body: string;
    href: string;
    linkLabel: string;
};

export const PERSONAS: Persona[] = [
    {
        title: "Owner and operator",
        tagline: "Control",
        body: "Know where margin, cash, and operational performance are moving before month-end. Own the morning questions: payroll, trucks, hiring, pricing.",
        href: "/analytics/command-center",
        linkLabel: "Operating view",
    },
    {
        title: "Private equity",
        tagline: "Portfolio intelligence",
        body: "Standardise financial and operational data across portfolio companies and identify value-creation opportunities from one comparable view.",
        href: "/analytics/portfolio-os",
        linkLabel: "Portfolio view",
    },
    {
        title: "Family office",
        tagline: "Investment visibility",
        body: "Evaluate operating companies with consistent financial and operational intelligence instead of bespoke monthly pack reads.",
        href: "/analytics/portfolio",
        linkLabel: "Roll-up view",
    },
    {
        title: "Strategic acquirer",
        tagline: "Acquisition intelligence",
        body: "Assess companies, normalise financial information, and monitor post-acquisition performance on a common operating layer.",
        href: "/analytics/acquisition-intelligence",
        linkLabel: "Acquisition view",
    },
];

export type ArchitectureStage = {
    step: string;
    title: string;
    body: string;
    examples: string[];
};

export const ARCHITECTURE_STAGES: ArchitectureStage[] = [
    {
        step: "01",
        title: "Systems of record",
        body: "Ledgera does not ask you to replace the systems you already run on.",
        examples: ["General ledger", "Field service", "Banking", "Payroll"],
    },
    {
        step: "02",
        title: "Normalization",
        body: "Chart of accounts mapping, vendor normalisation, and canonical periods across entities and locations.",
        examples: ["Account mapping", "Period alignment", "Entity roll-up"],
    },
    {
        step: "03",
        title: "Intelligence",
        body: "Earnings, margin, cash, and risk computed on published definitions with the evidence retained.",
        examples: ["Normalised earnings", "Leakage", "Covenants"],
    },
    {
        step: "04",
        title: "Decisions",
        body: "Eight-part decision records: what is true, how confident, what it means, what to do, what it is worth, what proves it.",
        examples: ["Priorities", "Assurance cases", "Interventions"],
    },
    {
        step: "05",
        title: "Audiences",
        body: "One reconciled record rendered for the operator, the lender, the insurer, and the acquirer.",
        examples: ["Owner view", "Lender report", "Diligence pack"],
    },
];

export const INDUSTRY_QUESTIONS = [
    "Which jobs lose money after warranty and rework are counted?",
    "What does a technician actually contribute after truck and callback cost?",
    "Which marketing spend produces margin rather than leads?",
    "How much revenue never converted because a call went unanswered?",
    "What is the business worth on normalised, documented earnings?",
    "Does the covenant hold if receivables age one band further?",
];

export const SECURITY_CONTROLS = [
    "Tenant data isolation enforced on every request",
    "Role-based access with entity-level permissions",
    "Audit logging on financial and administrative actions",
    "Encryption in transit and at rest",
    "Secure OAuth with scoped, revocable credentials",
    "API surface for institutional data exchange",
];

export const STANDING_NOTE =
    "Illustrative. Requires validated source data and management review.";
