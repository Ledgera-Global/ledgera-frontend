/**
 * Frontend contracts for the decision and simulation read models.
 *
 * These mirror the backend services under `services/decisions`,
 * `services/simulation`, and `services/reasoning`. The backend is the source of
 * truth; these types are the shape the UI is allowed to assume.
 */

export type Confidence = "high" | "moderate" | "low";
export type ProofStatus =
    | "recomputed"
    | "not_independently_derivable"
    | "refused"
    | "failed";
export type AuthorityClass =
    | "autonomous"
    | "operational"
    | "managerial"
    | "financial"
    | "executive"
    | "board";

export interface ReasoningRefusal {
    status: "refused";
    code: "constraint_violated";
    constraintId: string;
    refusalReason: string;
    violations: ConstraintFinding[];
}

export interface ClaimReasoning {
    claimId: string;
    reasoning: ConstraintFinding[];
    refusal: ReasoningRefusal | null;
}

export interface ProfitBridgeLine {
    key: string;
    label: string;
    amount: number | null;
    operation: "add" | "subtract" | "result";
    factIds: string[];
}

export interface CoverageAssessment {
    measuredRequired: number;
    requiredTotal: number;
    ratio: number;
    floor: number;
    sufficient: boolean;
    missingKeys: string[];
}

export interface ProfitBridge {
    lines: ProfitBridgeLine[];
    operatingEarnings: number;
    normalizedEbitda: number | null;
    status: "quoted" | "refused";
    refusalReason: string | null;
    coverage: CoverageAssessment;
}

export interface ProvableFigure {
    claimId: string;
    kind: string;
    label: string;
    amount: number | null;
    claimStatus: "published" | "refused";
    proofStatus: ProofStatus;
    independentlyDerivable: boolean;
    inputFactIds: string[];
    missingFactIds: string[];
    failure: string | null;
}

export interface DriverAssumption {
    key: string;
    label: string;
    value: number | null;
    display: string;
    source: string;
    measured: boolean;
    adjustment: number;
    rationale: string;
}

export interface ValuationAssumptions {
    multipleStatus: "quoted" | "refused";
    refusalReason: string | null;
    appliedMultiple: number;
    rangeLow: number;
    rangeHigh: number;
    upliftPoints: number;
    upliftValue: number;
    drivers: DriverAssumption[];
    missingDrivers: string[];
    coverage: CoverageAssessment;
}

export interface DecisionActionProposal {
    action: string;
    amountCents?: number | null;
    rationale: string;
}

export interface DecisionActionReview {
    proposal: DecisionActionProposal;
    httpStatus: 200 | 400 | 403 | 422;
    status: "authorized" | "refused";
    code:
        | "authorized"
        | "invalid_amount"
        | "unregistered_action"
        | "unknown_role"
        | "insufficient_authority";
    required: AuthorityClass | null;
    held: AuthorityClass | null;
    detail: string;
    reasoning?: ConstraintFinding[];
    counterevidence?: CounterevidenceSet;
    reasoningRefusal?: ReasoningRefusal | null;
}

export type ConstraintSeverity = "hard" | "soft";

export interface ConstraintFinding {
    constraintId: string;
    severity: ConstraintSeverity;
    subjectId: string;
    message: string;
}

export type CounterevidenceKind =
    | "unmeasured_fact"
    | "unmeasured_driver"
    | "unresolved_entity"
    | "stale_connection"
    | "low_attribution"
    | "no_adverse_evidence";

export type CounterevidenceSeverity = "info" | "watch" | "high";

export interface CounterevidenceItem {
    id: string;
    kind: CounterevidenceKind;
    severity: CounterevidenceSeverity;
    statement: string;
    sourceType: "fact" | "driver" | "entity" | "connection" | "outcome" | "ledger";
    sourceId: string | null;
    attributionConfidence: string | null;
}

export interface CounterevidenceSet {
    items: CounterevidenceItem[];
    strongest: CounterevidenceItem | null;
    attributionConfidence: string | null;
    coverage: {
        facts: boolean;
        drivers: boolean;
        entities: boolean;
        connections: boolean;
        attribution: boolean;
    };
}

export interface SecondOrderEffect {
    id: string;
    status: "structural" | "not_modelled";
    relationshipIds: string[];
    entityIds: string[];
    statement: string;
}

export interface ScenarioAssumption {
    id: string;
    statement: string;
    basis?: string | null;
}

export interface ScenarioDefinition {
    id: string;
    name: string;
    description?: string | null;
    assumptions: ScenarioAssumption[];
    /** Economic deltas. Costs remain positive magnitudes. */
    deltas?: Record<string, number>;
    driverDeltas?: Record<string, number>;
    relationshipIds?: string[];
    entityIds?: string[];
    factIds?: string[];
    upliftPoints?: number;
}

export interface SimulationCalculation {
    metric: string;
    label: string;
    baseline: number | null;
    scenario: number | null;
    delta: number | null;
    unit: "usd";
}

export interface SimulationReplay {
    status: "replayed";
    scenarioId: string;
    scenarioName: string;
    generatedAt: string;
    baseline: unknown;
    scenario: unknown;
    assumptions: ScenarioAssumption[];
    affectedEntities: string[];
    affectedFactIds: string[];
    affectedRelationshipIds: string[];
    calculations: SimulationCalculation[];
    confidenceRange: {
        entry: { valueLow: number; value: number; valueHigh: number } | null;
        exit: { valueLow: number; value: number; valueHigh: number } | null;
        note: string;
    };
    replayDigest: string;
    persistence: { factsWritten: false; relationshipsWritten: false };
    reasoning: ConstraintFinding[];
    counterevidence: CounterevidenceSet;
    secondOrder: SecondOrderEffect[];
}

export type SimulationRefusalCode =
    | "missing_scenario_identity"
    | "missing_assumptions"
    | "invalid_delta"
    | "unknown_driver_delta"
    | "driver_not_measured"
    | "baseline_facts_unmeasured"
    | "invalid_uplift"
    | "constraint_violated";

export interface SimulationRefusal {
    status: "refused";
    scenarioId: string;
    generatedAt: string;
    code: SimulationRefusalCode;
    refusalReason: string;
    assumptions: ScenarioAssumption[];
    affectedEntities: string[];
    affectedFactIds: string[];
    affectedRelationshipIds: string[];
    replayDigest: string;
    constraintId: string | null;
    violations: ConstraintFinding[];
}

export type SimulationResult = SimulationReplay | SimulationRefusal;

export interface SimulationReadModel {
    companyId: string;
    generatedAt: string;
    result: SimulationResult;
}

export type ObservationKind =
    | "customer_concentration"
    | "single_vendor_dependency"
    | "relationship_added"
    | "relationship_ended"
    | "relationship_changed"
    | "concentration_unmeasurable";

export type ObservationSeverity = "info" | "watch" | "high";

export interface ObservationEvidence {
    relationshipId: string;
    versionId: string;
    source: string;
    sourceRecordIds: string[];
}

export interface OntologyObservation {
    id: string;
    companyId: string;
    kind: ObservationKind;
    severity: ObservationSeverity;
    title: string;
    detail: string;
    observedAt: string;
    supportingRelationshipIds: string[];
    evidence: ObservationEvidence[];
    metrics: Record<string, number>;
}

export interface DecisionReadResponse {
    companyId: string;
    generatedAt: string;
    profitBridge: ProfitBridge;
    provableFigures: ProvableFigure[];
    exposures: OntologyObservation[];
    valuationAssumptions: ValuationAssumptions;
    scenario: SimulationResult | null;
    actionReview: DecisionActionReview | null;
    /** Tenant-level evidence inspected for every recommendation. */
    counterevidence?: CounterevidenceSet;
    /** Claim-level constraint outcomes, including coverage and proof. */
    claimReasoning?: ClaimReasoning[];
}

/** One actionable gap named by the read model. */
export interface GapItem {
    id: string;
    kind: "driver" | "evidence" | "constraint" | "counterevidence";
    label: string;
    detail: string;
    severity: "info" | "attention" | "unfavorable";
}
