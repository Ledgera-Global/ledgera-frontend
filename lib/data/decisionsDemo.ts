import type {
    CounterevidenceSet,
    DecisionReadResponse,
    SimulationReadModel,
} from "@/lib/types/decisions";

/**
 * Illustrative preview for the decision workspace.
 *
 * Every figure is invented and the proxy labels the response `demo`. It is
 * never served to an authenticated caller and never presented as measured.
 *
 * The arithmetic is deliberately consistent:
 *   revenue 428,000 - direct labour 112,000 - materials 68,000
 *     - payroll 104,000 - other operating 33,000 = 111,000 operating earnings
 *   111,000 - 7,000 owner compensation = 104,000 normalized EBITDA
 *   104,000 x 3.9 = 405,600 entry enterprise value
 *
 * Removing the duplicated 112,000 labour cost moves the scenario in the right
 * direction: costs are positive magnitudes, so the scenario delta is negative.
 */

const COVERAGE = {
    measuredRequired: 3,
    requiredTotal: 5,
    ratio: 0.6,
    floor: 0.5,
    sufficient: true,
    missingKeys: ["one_time_items", "non_cash_charges"],
};

const NO_ADVERSE_EVIDENCE: CounterevidenceSet = {
    items: [
        {
            id: "counterevidence:no_adverse_evidence",
            kind: "no_adverse_evidence",
            severity: "info",
            statement:
                "No adverse evidence was found in the illustrative ledger.",
            sourceType: "ledger",
            sourceId: null,
            attributionConfidence: null,
        },
    ],
    strongest: null,
    attributionConfidence: null,
    coverage: {
        facts: true,
        drivers: true,
        entities: true,
        connections: false,
        attribution: false,
    },
};

export const DECISIONS_DEMO: DecisionReadResponse = {
    companyId: "companyA",
    generatedAt: "2026-12-29T09:00:00.000Z",
    profitBridge: {
        lines: [
            {
                key: "collected_revenue",
                label: "Collected job cash",
                amount: 428000,
                operation: "add",
                factIds: ["companyA:trailing-12-months:collected_revenue"],
            },
            {
                key: "direct_labor_cost",
                label: "Direct labour",
                amount: 112000,
                operation: "subtract",
                factIds: ["companyA:trailing-12-months:direct_labor_cost"],
            },
            {
                key: "direct_material_cost",
                label: "Direct materials",
                amount: 68000,
                operation: "subtract",
                factIds: ["companyA:trailing-12-months:direct_material_cost"],
            },
            {
                key: "payroll_cost",
                label: "Payroll",
                amount: 104000,
                operation: "subtract",
                factIds: ["companyA:trailing-12-months:payroll_cost"],
            },
            {
                key: "other_operating_cost",
                label: "Other operating cost",
                amount: 33000,
                operation: "subtract",
                factIds: ["companyA:trailing-12-months:other_operating_cost"],
            },
            {
                key: "owner_compensation",
                label: "Owner compensation normalization",
                amount: -7000,
                operation: "add",
                factIds: ["companyA:trailing-12-months:owner_compensation"],
            },
            {
                key: "one_time_item",
                label: "No measured fact for one_time_item",
                amount: null,
                operation: "add",
                factIds: [],
            },
            {
                key: "non_cash_charge",
                label: "No measured fact for non_cash_charge",
                amount: null,
                operation: "add",
                factIds: [],
            },
            {
                key: "non_recurring_revenue",
                label: "Non-recurring revenue",
                amount: 0,
                operation: "add",
                factIds: ["companyA:trailing-12-months:non_recurring_revenue"],
            },
            {
                key: "related_party_rent",
                label: "No measured fact for related_party_rent",
                amount: null,
                operation: "add",
                factIds: [],
            },
            {
                key: "operating_earnings",
                label: "Operating earnings before adjustments",
                amount: 111000,
                operation: "result",
                factIds: [],
            },
            {
                key: "normalized_ebitda",
                label: "Normalized EBITDA",
                amount: 104000,
                operation: "result",
                factIds: [],
            },
        ],
        operatingEarnings: 111000,
        normalizedEbitda: 104000,
        status: "quoted",
        refusalReason: null,
        coverage: COVERAGE,
    },
    provableFigures: [
        {
            claimId: "claim:companyA:normalized_ebitda",
            kind: "normalized_ebitda",
            label: "Normalized (quality-of-earnings) EBITDA",
            amount: 104000,
            claimStatus: "published",
            proofStatus: "recomputed",
            independentlyDerivable: true,
            inputFactIds: [
                "companyA:trailing-12-months:collected_revenue",
                "companyA:trailing-12-months:direct_labor_cost",
                "companyA:trailing-12-months:direct_material_cost",
                "companyA:trailing-12-months:payroll_cost",
                "companyA:trailing-12-months:other_operating_cost",
                "companyA:trailing-12-months:owner_compensation",
                "companyA:trailing-12-months:non_recurring_revenue",
            ],
            missingFactIds: [],
            failure: null,
        },
        {
            claimId: "claim:companyA:enterprise_value",
            kind: "enterprise_value",
            label: "Enterprise value, entry leg",
            amount: 405600,
            claimStatus: "published",
            proofStatus: "not_independently_derivable",
            independentlyDerivable: false,
            inputFactIds: ["companyA:trailing-12-months:collected_revenue"],
            missingFactIds: [],
            failure:
                "Enterprise value also depends on the derived multiple, so it is not independently re-derivable from facts alone.",
        },
    ],
    exposures: [
        {
            id: "observation:companyA:concentration_unmeasurable:",
            companyId: "companyA",
            kind: "concentration_unmeasurable",
            severity: "info",
            title: "Customer concentration is not measurable",
            detail:
                "Customer relationships are evidenced, but no positive measured revenue is attached, so a revenue share would be invented.",
            observedAt: "2026-12-29T09:00:00.000Z",
            supportingRelationshipIds: ["relationship:customer-1"],
            evidence: [
                {
                    relationshipId: "relationship:customer-1",
                    versionId: "version:1",
                    source: "illustrative",
                    sourceRecordIds: ["customer-1"],
                },
            ],
            metrics: { customerRelationships: 1 },
        },
    ],
    valuationAssumptions: {
        multipleStatus: "quoted",
        refusalReason: null,
        appliedMultiple: 3.9,
        rangeLow: 3.4,
        rangeHigh: 4.4,
        upliftPoints: 0.2,
        upliftValue: 20800,
        drivers: [
            {
                key: "growth",
                label: "Growth",
                value: null,
                display: "Not measured",
                source: "No measured trailing-period growth series.",
                measured: false,
                adjustment: 0,
                rationale:
                    "Not measured, so this driver contributes no adjustment and widens the range.",
            },
            {
                key: "margin_level",
                label: "Margin level",
                value: 57.9,
                display: "57.9%",
                source: "Illustrative gross margin.",
                measured: true,
                adjustment: 0.2,
                rationale: "Margin sits above the illustrative band.",
            },
            {
                key: "recurring_revenue",
                label: "Recurring revenue",
                value: null,
                display: "Not measured",
                source: "No service-agreement integration.",
                measured: false,
                adjustment: 0,
                rationale: "An unmeasured driver contributes no adjustment.",
            },
        ],
        missingDrivers: ["growth", "recurring_revenue", "customer_concentration"],
        coverage: COVERAGE,
    },
    scenario: {
        status: "replayed",
        scenarioId: "remove-labor-double-count",
        scenarioName: "Remove a labour double-count",
        generatedAt: "2026-12-29T09:00:00.000Z",
        baseline: {},
        scenario: {},
        assumptions: [
            {
                id: "remove-labor-double-count:assumption",
                statement:
                    "Job labour is already included in payroll. Removing the job-cost labour line leaves payroll as the single deduction.",
                basis: "Illustrative management review of the labour ledger.",
            },
        ],
        affectedEntities: [],
        affectedFactIds: ["companyA:trailing-12-months:direct_labor_cost"],
        affectedRelationshipIds: [],
        calculations: [
            {
                metric: "revenue",
                label: "Collected revenue",
                baseline: 428000,
                scenario: 428000,
                delta: 0,
                unit: "usd",
            },
            {
                metric: "gross_profit",
                label: "Gross profit",
                baseline: 248000,
                scenario: 360000,
                delta: 112000,
                unit: "usd",
            },
            {
                metric: "operating_earnings",
                label: "Operating earnings",
                baseline: 111000,
                scenario: 223000,
                delta: 112000,
                unit: "usd",
            },
            {
                metric: "normalized_ebitda",
                label: "Normalized EBITDA",
                baseline: 104000,
                scenario: 216000,
                delta: 112000,
                unit: "usd",
            },
            {
                metric: "entry_enterprise_value",
                label: "Entry enterprise value",
                baseline: 405600,
                scenario: 842400,
                delta: 436800,
                unit: "usd",
            },
            {
                metric: "exit_enterprise_value",
                label: "Exit enterprise value",
                baseline: 426400,
                scenario: 885600,
                delta: 459200,
                unit: "usd",
            },
        ],
        confidenceRange: {
            entry: { valueLow: 734400, value: 842400, valueHigh: 950400 },
            exit: { valueLow: 777600, value: 885600, valueHigh: 993600 },
            note:
                "Illustrative range only. It reflects model uncertainty, not the probability that the scenario occurs.",
        },
        replayDigest: "demo-digest",
        persistence: { factsWritten: false, relationshipsWritten: false },
        reasoning: [],
        counterevidence: NO_ADVERSE_EVIDENCE,
        secondOrder: [
            {
                id: "second-order:1",
                status: "not_modelled",
                relationshipIds: ["relationship:vendor-1"],
                entityIds: ["vendor-1"],
                statement:
                    "A connected vendor relationship exists, but no measured elasticity supports an indirect estimate.",
            },
        ],
    },
    actionReview: null,
    counterevidence: NO_ADVERSE_EVIDENCE,
    claimReasoning: [
        {
            claimId: "claim:companyA:normalized_ebitda",
            reasoning: [],
            refusal: null,
        },
        {
            claimId: "claim:companyA:enterprise_value",
            reasoning: [],
            refusal: null,
        },
    ],
};

export const SIMULATION_DEMO: SimulationReadModel = {
    companyId: "companyA",
    generatedAt: "2026-12-29T09:00:00.000Z",
    result: DECISIONS_DEMO.scenario as SimulationReadModel["result"],
};
