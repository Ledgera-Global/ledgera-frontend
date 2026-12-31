import { EvidenceBadge } from "@/components/institutional/ProvenanceBadge";
import { DataTable } from "@/components/lids/DataTable";
import { MetricCard } from "@/components/lids/MetricCard";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { StatusPill } from "@/components/lids/StatusPill";

import {
  claimTone,
  evidenceStatusOf,
  formatAmount,
  formatKind,
  formatRatio,
  reconstructionTone,
  relationshipLabel,
  relationshipTone,
} from "@/lib/institutionalDisplay";
import type {
  DerivedClaim,
  EconomicFact,
  OntologyReadModel,
  ReconstructionResult,
} from "@/lib/types/institutional";

function factById(facts: EconomicFact[], id: string): EconomicFact | null {
  return facts.find((fact) => fact.id === id) ?? null;
}

function reconstructionFor(
  reconstructions: ReconstructionResult[],
  claimId: string
): ReconstructionResult | null {
  return (
    reconstructions.find((item) => item.claimId === claimId) ?? null
  );
}

function ClaimCard({
  claim,
  facts,
  reconstruction,
}: {
  claim: DerivedClaim;
  facts: EconomicFact[];
  reconstruction: ReconstructionResult | null;
}) {
  const inputs = claim.inputFactIds
    .map((id) => factById(facts, id))
    .filter((fact): fact is EconomicFact => fact !== null);
  const missing = claim.missingFactIds
    .map((id) => factById(facts, id))
    .filter((fact): fact is EconomicFact => fact !== null);

  return (
    <article className="led-card space-y-6 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="led-id break-all">{claim.id}</p>
          <h3 className="mt-2 text-xl font-semibold">{claim.label}</h3>
          <p className="mt-1 text-sm text-led-slate">
            Method {claim.methodId}
          </p>
        </div>
        <div className="text-right">
          <p className="led-figure text-2xl">
            {formatAmount(claim.amount, claim.unit)}
          </p>
          <p className="mt-2">
            <StatusPill tone={claimTone(claim.status)}>
              {claim.status}
            </StatusPill>
          </p>
        </div>
      </div>

      {claim.refusalReason ? (
        <p className="border-l-2 border-led-attention pl-3 text-sm leading-6">
          {claim.refusalReason}
        </p>
      ) : null}

      {reconstruction ? (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <StatusPill
            tone={reconstructionTone(
              reconstruction.verified,
              reconstruction.failure
            )}
          >
            {reconstruction.verified
              ? "Recomputed from facts"
              : "Recompute did not verify"}
          </StatusPill>
          <span className="text-led-slate">
            Published {formatAmount(reconstruction.published, claim.unit)};
            recomputed {formatAmount(reconstruction.recomputed, claim.unit)}
          </span>
        </div>
      ) : null}
      {reconstruction?.failure ? (
        <p className="text-sm leading-6 text-led-unfavorable">
          {reconstruction.failure}
        </p>
      ) : null}

      <div>
        <h4 className="text-sm font-medium">Input facts</h4>
        {inputs.length === 0 ? (
          <p className="mt-2 text-sm text-led-slate">
            No input facts are recorded for this claim.
          </p>
        ) : (
          <ul className="mt-3 space-y-4">
            {inputs.map((fact) => (
              <li
                key={fact.id}
                className="grid gap-3 border-t border-led-line pt-4 sm:grid-cols-[1fr_auto]"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {formatKind(fact.kind)}
                  </p>
                  <p className="led-id mt-1 break-all">{fact.id}</p>
                  <p className="mt-2 text-sm leading-6 text-led-slate">
                    {fact.source}
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="led-figure">
                    {formatAmount(fact.amount, fact.unit)}
                  </p>
                  <div className="mt-2">
                    <EvidenceBadge status={evidenceStatusOf(fact)} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {missing.length > 0 ? (
        <div>
          <h4 className="text-sm font-medium">Facts still required</h4>
          <ul className="mt-3 space-y-2">
            {missing.map((fact) => (
              <li key={fact.id} className="text-sm leading-6">
                <span className="font-medium">{formatKind(fact.kind)}</span>
                {" — "}
                {fact.source}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}

export function NumberComposition({
  ontology,
}: {
  ontology: OntologyReadModel;
}) {
  const coverage = ontology.coverage;
  const relationshipRows = ontology.relationships.map((relationship) => ({
    relationship: relationshipLabel(relationship.kind),
    from: relationship.fromEntityId,
    to: relationship.toEntityId,
    status: (
      <StatusPill tone={relationshipTone(relationship.state)}>
        {relationship.state}
      </StatusPill>
    ),
    version: String(relationship.revision),
    evidence: (
      <span className="flex flex-col gap-2 text-sm">
        <span>{relationship.source}</span>
        <EvidenceBadge status={relationship.provenance.status} />
      </span>
    ),
  }));

  return (
    <section aria-labelledby="composition-heading" className="space-y-8">
      <SectionHeading
        eyebrow="What this number is made of"
        title="Claims, facts and their provenance"
        description="Each published figure is a derived claim over named facts. A claim that cannot be recomputed from those facts is shown as a defect, not quietly retained."
        headingId="composition-heading"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          eyebrow="Required facts measured"
          value={`${coverage.measured} / ${coverage.required}`}
          delta={{
            tone: coverage.sufficient ? "favorable" : "attention",
            label: coverage.sufficient
              ? "Above the publication floor"
              : "Below the publication floor",
          }}
          footnote={`Coverage ${formatRatio(coverage.ratio)} against a floor of ${formatRatio(coverage.floor)}.`}
        />
        <MetricCard
          eyebrow="Published claims"
          value={String(
            ontology.claims.filter((claim) => claim.status === "published")
              .length
          )}
          footnote={`${ontology.claims.length} claims are carried in this read model.`}
        />
        <MetricCard
          eyebrow="Facts in the ledger"
          value={String(ontology.facts.length)}
          footnote={`${ontology.entities.length} entities and ${ontology.relationships.length} relationships are linked.`}
        />
        <MetricCard
          eyebrow="Current relationships"
          value={String(ontology.graph.currentRelationshipIds.length)}
          footnote={`${ontology.graph.skipped.length} skipped; generated ${ontology.graph.generatedAt}.`}
        />
      </div>

      {coverage.missingKinds.length > 0 ? (
        <p className="text-sm leading-6 text-led-slate">
          Missing required fact kinds:{" "}
          {coverage.missingKinds.map(formatKind).join(", ")}.
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {ontology.claims.map((claim) => (
          <ClaimCard
            key={claim.id}
            claim={claim}
            facts={ontology.facts}
            reconstruction={reconstructionFor(
              ontology.reconstructions,
              claim.id
            )}
          />
        ))}
      </div>

      {relationshipRows.length > 0 ? (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">
            Economic relationships in this read
          </h3>
          <DataTable
            caption="Economic relationships in this ontology read"
            columns={[
              { key: "relationship", label: "Relationship" },
              { key: "from", label: "From" },
              { key: "to", label: "To" },
              { key: "status", label: "Status" },
              { key: "version", label: "Version", numeric: true },
              { key: "evidence", label: "Evidence" },
            ]}
            rows={relationshipRows}
          />
        </div>
      ) : null}
    </section>
  );
}
