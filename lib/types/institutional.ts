/**
 * Phase 6 institutional evidence contracts.
 *
 * These mirror the backend ontology, relationship and governance read models.
 * Nothing in this file is a second source of truth: the backend remains the
 * authority on what was measured, what was inferred, and what was authorized.
 */

export type FactEvidenceStatus =
  | "observed"
  | "reported"
  | "estimated"
  | "inferred"
  | "calculated"
  | "unknown"
  | "not_applicable";

export interface FactProvenance {
  status: FactEvidenceStatus;
  source: string;
  capturedAt: string | null;
  confidence: number | null;
  method: string | null;
}

export interface TemporalInterval {
  start: string;
  end: string | null;
}

export interface FactTemporal {
  eventAt: string | null;
  ingestedAt: string | null;
  processedAt: string | null;
  recordedAt: string | null;
  accountingAt: string | null;
  forecastFor: string | null;
  valid: TemporalInterval;
}

export type FactBasis = "measured" | "unmeasured";
export type FactUnit = "usd" | "count";

export interface EconomicFact {
  id: string;
  kind: string;
  entityId: string;
  periodId: string;
  amount: number | null;
  unit: FactUnit;
  basis: FactBasis;
  source: string;
  provenance?: FactProvenance;
  temporal?: FactTemporal;
}

export interface DerivedClaim {
  id: string;
  kind: string;
  label: string;
  amount: number | null;
  unit: FactUnit;
  status: "published" | "refused";
  methodId: string;
  inputFactIds: string[];
  missingFactIds: string[];
  refusalReason: string | null;
}

export interface ReconstructionResult {
  claimId: string;
  kind: string;
  verified: boolean;
  recomputed: number | null;
  published: number | null;
  failure: string | null;
}

export interface OntologyCoverage {
  measured: number;
  required: number;
  ratio: number;
  floor: number;
  sufficient: boolean;
  missingKinds: string[];
}

export interface OntologyEntity {
  id: string;
  kind: string;
  label: string;
  description: string;
  parentId: string | null;
}

export type RelationshipKind =
  | "owns"
  | "operates"
  | "employs"
  | "purchases_from"
  | "sells_to"
  | "depends_on"
  | "supplies"
  | "finances"
  | "guarantees"
  | "insures"
  | "competes_with"
  | "influences"
  | "constrained_by"
  | "produces"
  | "consumes"
  | "repairs"
  | "replaces"
  | "dispatches"
  | "services"
  | "pays"
  | "collects_from"
  | "owes";

export type RelationshipState = "active" | "ended" | "unknown";

export interface EconomicRelationship {
  id: string;
  companyId: string;
  kind: RelationshipKind;
  fromEntityId: string;
  toEntityId: string;
  state: RelationshipState;
  valid: TemporalInterval;
  source: string;
  sourceRecordIds: string[];
  provenance: FactProvenance;
  origin: "source_record" | "manual";
  revision: number;
  supersedesId: string | null;
  versionId: string;
  recordedAt: string;
}

export interface ObservationEvidence {
  relationshipId: string;
  versionId: string;
  source: string;
  sourceRecordIds: string[];
}

export interface OntologyObservation {
  id: string;
  companyId: string;
  kind: string;
  severity: "info" | "watch" | "high";
  title: string;
  detail: string;
  observedAt: string;
  supportingRelationshipIds: string[];
  evidence: ObservationEvidence[];
  metrics: Record<string, number>;
}

export interface OntologyGraph {
  generatedAt: string;
  currentRelationshipIds: string[];
  skipped: unknown[];
  storage: string;
}

export interface OntologyReadModel {
  companyId: string;
  enterpriseId: string;
  periodId: string;
  entities: OntologyEntity[];
  facts: EconomicFact[];
  claims: DerivedClaim[];
  reconstructions: ReconstructionResult[];
  coverage: OntologyCoverage;
  warnings: string[];
  generatedAt: string;
  relationships: EconomicRelationship[];
  observations: OntologyObservation[];
  graph: OntologyGraph;
}

export type AuthorityClass =
  | "autonomous"
  | "operational"
  | "managerial"
  | "financial"
  | "executive"
  | "board";

export type ActorKind = "human" | "system";
export type RiskTier = 0 | 1 | 2 | 3 | 4;

export interface DecisionRecord {
  recordId: string;
  companyId: string;
  action: string;
  riskTier: RiskTier;
  authorityRequired: AuthorityClass;
  authorityHeld: AuthorityClass;
  actorKind: ActorKind;
  actorId: string;
  policy: string;
  rationale: string;
  inputsDigest: string;
  inputs: Record<string, unknown>;
  recommendation: Record<string, unknown>;
  amountCents: number | null;
  decidedAt: string;
  sequence: number;
  previousHash: string | null;
  hash: string;
}

export interface DecisionChainStatus {
  valid: boolean;
  length: number;
  brokenAt: number | null;
  reason: string | null;
  headHash: string | null;
}

export interface DecisionChainRead {
  companyId: string;
  count: number;
  chain: DecisionChainStatus;
  storage: string;
  decisions: DecisionRecord[];
}
