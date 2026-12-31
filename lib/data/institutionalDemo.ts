import type {
  DecisionChainRead,
  OntologyReadModel,
} from "@/lib/types/institutional";

/**
 * Illustrative evidence for the signed-out product preview.
 *
 * Every identifier is fictional and the proxy marks the response `demo`. It is
 * never returned to an authenticated caller, and no amount here is presented as
 * measured customer data.
 */
export const ONTOLOGY_DEMO: OntologyReadModel = {
  companyId: "companyA",
  enterpriseId: "enterprise:companyA",
  periodId: "trailing-12-months",
  entities: [
    {
      id: "enterprise:companyA",
      kind: "enterprise",
      label: "Illustrative enterprise",
      description: "The owning entity for this preview graph.",
      parentId: null,
    },
    {
      id: "company:companyA",
      kind: "company",
      label: "Illustrative operating company",
      description: "One fictional company used only for the product preview.",
      parentId: "enterprise:companyA",
    },
  ],
  facts: [
    {
      id: "companyA:trailing-12-months:collected_revenue",
      kind: "collected_revenue",
      entityId: "companyA",
      periodId: "trailing-12-months",
      amount: 428000,
      unit: "usd",
      basis: "measured",
      source: "Illustrative collected-cash ledger.",
      provenance: {
        status: "calculated",
        source: "Illustrative collected-cash ledger.",
        capturedAt: null,
        confidence: null,
        method: "preview.collected-cash@1",
      },
      temporal: {
        eventAt: null,
        ingestedAt: null,
        processedAt: null,
        recordedAt: null,
        accountingAt: null,
        forecastFor: null,
        valid: {
          start: "2025-12-01T00:00:00.000Z",
          end: "2026-12-01T00:00:00.000Z",
        },
      },
    },
    {
      id: "companyA:trailing-12-months:direct_labor_cost",
      kind: "direct_labor_cost",
      entityId: "companyA",
      periodId: "trailing-12-months",
      amount: 112000,
      unit: "usd",
      basis: "measured",
      source: "Illustrative job-cost ledger.",
      provenance: {
        status: "calculated",
        source: "Illustrative job-cost ledger.",
        capturedAt: null,
        confidence: null,
        method: "preview.job-cost@1",
      },
      temporal: {
        eventAt: null,
        ingestedAt: null,
        processedAt: null,
        recordedAt: null,
        accountingAt: null,
        forecastFor: null,
        valid: {
          start: "2025-12-01T00:00:00.000Z",
          end: "2026-12-01T00:00:00.000Z",
        },
      },
    },
    {
      id: "companyA:trailing-12-months:one_time_item",
      kind: "one_time_item",
      entityId: "companyA",
      periodId: "trailing-12-months",
      amount: null,
      unit: "usd",
      basis: "unmeasured",
      source: "No illustrative one-time item was supplied.",
      provenance: {
        status: "unknown",
        source: "No illustrative one-time item was supplied.",
        capturedAt: null,
        confidence: null,
        method: null,
      },
    },
  ],
  claims: [
    {
      id: "claim:companyA:trailing-12-months:normalized_ebitda",
      kind: "normalized_ebitda",
      label: "Normalized (quality-of-earnings) EBITDA",
      amount: 104000,
      unit: "usd",
      status: "published",
      methodId: "preview.normalized-ebitda@1",
      inputFactIds: [
        "companyA:trailing-12-months:collected_revenue",
        "companyA:trailing-12-months:direct_labor_cost",
      ],
      missingFactIds: [],
      refusalReason: null,
    },
    {
      id: "claim:companyA:trailing-12-months:enterprise_value",
      kind: "enterprise_value",
      label: "Enterprise value, entry leg",
      amount: 405600,
      unit: "usd",
      status: "published",
      methodId: "preview.enterprise-value@1",
      inputFactIds: ["companyA:trailing-12-months:collected_revenue"],
      missingFactIds: [],
      refusalReason: null,
    },
  ],
  reconstructions: [
    {
      claimId: "claim:companyA:trailing-12-months:normalized_ebitda",
      kind: "normalized_ebitda",
      verified: true,
      recomputed: 104000,
      published: 104000,
      failure: null,
    },
    {
      claimId: "claim:companyA:trailing-12-months:enterprise_value",
      kind: "enterprise_value",
      verified: false,
      recomputed: null,
      published: 405600,
      failure:
        "Enterprise value also depends on the derived multiple, so it is not independently re-derivable from facts alone.",
    },
  ],
  coverage: {
    measured: 2,
    required: 3,
    ratio: 0.67,
    floor: 0.5,
    sufficient: true,
    missingKinds: ["one_time_item"],
  },
  warnings: [
    "This is an illustrative preview. No customer system of record was read.",
  ],
  generatedAt: "2026-12-29T09:00:00.000Z",
  relationships: [
    {
      id: "relationship:illustrative-customer",
      companyId: "companyA",
      kind: "collects_from",
      fromEntityId: "company:companyA",
      toEntityId: "entity:customer:companyA:illustrative",
      state: "active",
      valid: {
        start: "2025-12-01T00:00:00.000Z",
        end: null,
      },
      source: "illustrative",
      sourceRecordIds: ["preview-customer-1"],
      provenance: {
        status: "calculated",
        source: "Illustrative invoice record.",
        capturedAt: null,
        confidence: null,
        method: "preview.relationship@1",
      },
      origin: "source_record",
      revision: 1,
      supersedesId: null,
      versionId: "relationship-version:illustrative-1",
      recordedAt: "2026-12-29T09:00:00.000Z",
    },
  ],
  observations: [
    {
      id: "observation:companyA:concentration_unmeasurable:",
      companyId: "companyA",
      kind: "concentration_unmeasurable",
      severity: "info",
      title: "Customer concentration is not measurable",
      detail:
        "A customer relationship is illustrated, but no measured revenue is attached, so a revenue share would be invented.",
      observedAt: "2026-12-29T09:00:00.000Z",
      supportingRelationshipIds: ["relationship:illustrative-customer"],
      evidence: [
        {
          relationshipId: "relationship:illustrative-customer",
          versionId: "relationship-version:illustrative-1",
          source: "illustrative",
          sourceRecordIds: ["preview-customer-1"],
        },
      ],
      metrics: { customerRelationships: 1 },
    },
  ],
  graph: {
    generatedAt: "2026-12-29T09:00:00.000Z",
    currentRelationshipIds: ["relationship:illustrative-customer"],
    skipped: [],
    storage: "illustrative preview",
  },
};

export const DECISION_CHAIN_DEMO: DecisionChainRead = {
  companyId: "companyA",
  count: 1,
  chain: {
    valid: true,
    length: 1,
    brokenAt: null,
    reason: null,
    headHash: "demo-head-hash",
  },
  storage: "illustrative preview",
  decisions: [
    {
      recordId: "demo-record-1",
      companyId: "companyA",
      action: "generate_recommendation",
      riskTier: 0,
      authorityRequired: "autonomous",
      authorityHeld: "autonomous",
      actorKind: "system",
      actorId: "illustrative-preview",
      policy: "authority.generate_recommendation@1",
      rationale:
        "A preview recommendation may be produced without changing any record.",
      inputsDigest: "demo-inputs-digest",
      inputs: { preview: true },
      recommendation: { statement: "Review the illustrative labour ledger." },
      amountCents: null,
      decidedAt: "2026-12-29T09:00:00.000Z",
      sequence: 1,
      previousHash: null,
      hash: "demo-head-hash",
    },
  ],
};
