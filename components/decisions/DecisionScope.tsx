import { SectionHeading } from "@/components/lids/SectionHeading";
import { StatusPill } from "@/components/lids/StatusPill";
import type { ClaimReasoning, CounterevidenceSet } from "@/lib/types/decisions";

export function ClaimReasoningSection({
  reasoning,
}: {
  reasoning: ClaimReasoning[];
}) {
  if (reasoning.length === 0) return null;
  return (
    <section aria-labelledby="claim-reasoning-heading" className="space-y-6">
      <SectionHeading
        eyebrow="2a. Evidence behind the claims"
        title="What the reasoning layer found"
        description="Constraints run against the claim itself. A hard failure withholds the claim rather than annotating it into existence."
        headingId="claim-reasoning-heading"
      />
      <ul className="grid gap-4 lg:grid-cols-2">
        {reasoning.map((entry) => (
          <li key={entry.claimId} className="led-card p-6">
            <p className="led-id break-all">{entry.claimId}</p>
            {entry.refusal ? (
              <>
                <p className="mt-3">
                  <StatusPill tone="unfavorable">Claim withheld</StatusPill>
                </p>
                <p className="mt-3 text-sm leading-6">
                  {entry.refusal.refusalReason}
                </p>
              </>
            ) : entry.reasoning.length === 0 ? (
              <p className="mt-3 text-sm leading-6 text-led-slate">
                No constraint finding was raised for this claim.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {entry.reasoning.map((finding) => (
                  <li
                    key={`${finding.constraintId}:${finding.subjectId}`}
                    className="border-l-2 border-led-line pl-3 text-sm leading-6"
                  >
                    <StatusPill
                      tone={
                        finding.severity === "hard"
                          ? "unfavorable"
                          : "attention"
                      }
                    >
                      {finding.severity}
                    </StatusPill>
                    <p className="mt-2">{finding.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ScopeAndProvenance({
  counterevidence,
}: {
  counterevidence: CounterevidenceSet | null;
}) {
  return (
    <section aria-labelledby="scope-heading" className="led-card p-6">
      <SectionHeading
        eyebrow="Scope and provenance"
        title="What this workspace does not claim"
        description="Scenario outputs are read models. Action review is a dry run. Nothing on this page executes a transaction, writes a fact, or records a decision."
        headingId="scope-heading"
      />
      <ul className="mt-6 space-y-3 text-sm leading-6">
        <li>
          A scenario can be computable and still be wrong. The assumptions and
          counterevidence travel with the result so the reader can reject the
          premise.
        </li>
        <li>
          Authority is checked against the backend registry on every review. An
          authorized review is not an executed action.
        </li>
        <li>
          No measured connection status is upgraded by a scenario. No unmeasured
          driver is filled in to make a valuation appear.
        </li>
        {counterevidence && (
          <li>
            Counterevidence coverage: facts{" "}
            {String(counterevidence.coverage.facts)}, drivers{" "}
            {String(counterevidence.coverage.drivers)}, entities{" "}
            {String(counterevidence.coverage.entities)}, connections{" "}
            {String(counterevidence.coverage.connections)}, attribution{" "}
            {String(counterevidence.coverage.attribution)}.
          </li>
        )}
      </ul>
    </section>
  );
}
