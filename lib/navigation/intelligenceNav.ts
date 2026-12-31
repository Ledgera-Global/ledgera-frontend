/**
 * Authenticated Intelligence taxonomy.
 *
 * The header, mobile drawer and command palette all read this one list. A page
 * cannot appear in one navigation surface and disappear from another, and a
 * destination cannot be added without declaring the group it belongs to.
 *
 * Every href below resolves to a shipped route under app/analytics.
 */

export type IntelligenceLink = {
    label: string;
    href: string;
    /** Extra words a user might search for ("cash", "EBITDA", "covenants"). */
    keywords: string;
};

export type IntelligenceGroup = {
    id: string;
    label: string;
    description: string;
    links: IntelligenceLink[];
};

export const INTELLIGENCE_GROUPS: IntelligenceGroup[] = [
    {
        id: "operate",
        label: "Operate",
        description: "The daily operating picture and the engines behind it.",
        links: [
            {
                label: "Analytics Overview",
                href: "/analytics",
                keywords: "overview dashboard leakage cash margin efficiency ar",
            },
            {
                label: "Command Center",
                href: "/analytics/command-center",
                keywords: "cash payroll receivables owner daily",
            },
            {
                label: "Live Visibility",
                href: "/analytics/live",
                keywords: "connections events freshness real time stream",
            },
            {
                label: "Weekly CEO Briefing",
                href: "/analytics/executive",
                keywords: "weekly briefing priorities alerts recommendations",
            },
            {
                label: "Engines",
                href: "/analytics/engines",
                keywords: "calculations models methodology engine outputs",
            },
        ],
    },
    {
        id: "evidence",
        label: "Evidence & decisions",
        description: "Definitions, provenance, measured gaps and open findings.",
        links: [
            {
                label: "Decision Intelligence",
                href: "/analytics/decisions",
                keywords: "decision proof bridge scenario action authority",
            },
            {
                label: "Institutional Evidence",
                href: "/analytics/institutional",
                keywords: "facts relationships provenance claims reconstruction decision chain authority",
            },
            {
                label: "Metric Standard",
                href: "/analytics/metric-standard",
                keywords: "definitions snapshots sealed quote metric standard",
            },
            {
                label: "Data Coverage",
                href: "/analytics/data-coverage",
                keywords: "coverage sources integrations missing evidence",
            },
            {
                label: "Assurance Cases",
                href: "/analytics/assurance-cases",
                keywords: "findings cases owner due outcome assurance",
            },
            {
                label: "Interventions",
                href: "/analytics/interventions",
                keywords: "attribution intervention measured change outcome",
            },
            {
                label: "Value Recovery Ledger",
                href: "/analytics/value-recovery",
                keywords: "recovery leakage margin recoverable dollars",
            },
        ],
    },
    {
        id: "capital",
        label: "Value & capital",
        description: "Enterprise value, capital structure and transaction readiness.",
        links: [
            {
                label: "Value Growth",
                href: "/analytics/value-growth",
                keywords: "enterprise value ebitda multiple growth valuation",
            },
            {
                label: "Capital Intelligence",
                href: "/analytics/capital",
                keywords: "capital debt covenants allocation interest",
            },
            {
                label: "Exit Readiness",
                href: "/analytics/exit-readiness",
                keywords: "exit sale diligence readiness buyer",
            },
            {
                label: "Acquisition & Diligence",
                href: "/analytics/acquisition",
                keywords: "acquisition target diligence multiple score",
            },
            {
                label: "Acquisition Intelligence",
                href: "/analytics/acquisition-intelligence",
                keywords: "deal post close normalized target performance",
            },
            {
                label: "Portfolio",
                href: "/analytics/portfolio",
                keywords: "portfolio companies rollup performance",
            },
            {
                label: "Portfolio OS",
                href: "/analytics/portfolio-os",
                keywords: "portfolio comparison allocation capital operating system",
            },
        ],
    },
    {
        id: "risk",
        label: "Risk & lending",
        description: "Underwriting, covenants, insurance and exposure evidence.",
        links: [
            {
                label: "Institutional Risk",
                href: "/analytics/institutional-risk",
                keywords: "risk debt covenant executive lender",
            },
            {
                label: "Lender Readiness",
                href: "/analytics/lender-readiness",
                keywords: "lender report coverage covenants underwriting",
            },
            {
                label: "Corporate Risk Ledger",
                href: "/analytics/risk-ledger",
                keywords: "insurance exposure claims policies risk ledger",
            },
        ],
    },
    {
        id: "network",
        label: "Network & growth",
        description: "Cohort comparison and the economics of demand.",
        links: [
            {
                label: "Benchmarks",
                href: "/analytics/benchmarks",
                keywords: "benchmark cohort percentile peer comparison",
            },
            {
                label: "Marketing Profit",
                href: "/analytics/marketing-profit",
                keywords: "marketing spend margin leads campaigns",
            },
            {
                label: "Marketing Drilldown",
                href: "/analytics/marketing-drilldown",
                keywords: "marketing channel campaign drilldown spend",
            },
            {
                label: "Missed Calls",
                href: "/analytics/missed-calls",
                keywords: "missed calls revenue recovery phone demand",
            },
        ],
    },
];

/** Flat list, in display order, for the command palette and mobile search. */
export const INTELLIGENCE_LINKS: IntelligenceLink[] = INTELLIGENCE_GROUPS.flatMap(
    (group) => group.links
);

/** Compatibility shape used by the previous navigation component. */
export const INSTITUTIONAL_LINKS: Array<{ label: string; href: string }> =
    INTELLIGENCE_LINKS.map(({ label, href }) => ({ label, href }));

export type IntelligenceSearchResult = IntelligenceLink & {
    group: string;
};

/**
 * Deterministic local search. Label matches rank first, then keyword matches;
 * an empty query returns the full directory in taxonomy order.
 */
export function searchIntelligence(query: string): IntelligenceSearchResult[] {
    const needle = query.trim().toLowerCase();
    const all = INTELLIGENCE_GROUPS.flatMap((group) =>
        group.links.map((link) => ({ ...link, group: group.label }))
    );
    if (!needle) return all;

    const labelMatches: IntelligenceSearchResult[] = [];
    const keywordMatches: IntelligenceSearchResult[] = [];

    for (const link of all) {
        if (link.label.toLowerCase().includes(needle)) {
            labelMatches.push(link);
        } else if (
            link.keywords.toLowerCase().includes(needle) ||
            link.group.toLowerCase().includes(needle)
        ) {
            keywordMatches.push(link);
        }
    }

    return [...labelMatches, ...keywordMatches];
}
