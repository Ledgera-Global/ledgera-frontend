import { Container } from "@/components/lids/Container";
import { DecisionPanel } from "@/components/lids/DecisionPanel";
import { SectionHeading } from "@/components/lids/SectionHeading";

// design-system.md §6.1 item 6 — decision intelligence. The eight-part decision
// record is shown in full; nothing is omitted, including the part that says how
// the claim would be proven or disproven.
export function DecisionIntelligence() {
  return (
    <section className="bg-led-ivory" aria-labelledby="decision-heading">
      <Container className="led-section">
        <SectionHeading
          headingId="decision-heading"
          eyebrow="Decision intelligence"
          title="Every recommendation carries its own case file."
          description="Eight parts, in a fixed order: what is true, how confident, what it means, what changed, what to do, why, what it is worth, and what would prove it."
        />

        <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div className="min-w-0">
            <dl className="space-y-6">
              <div className="min-w-0 border-t border-led-line pt-5">
                <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-led-slate">
                  No silent assumptions
                </dt>
                <dd className="mt-2 text-sm leading-[1.65] text-led-slate">
                  Confidence is stated on every figure, and a number that cannot be
                  substantiated is marked unverified rather than smoothed into an
                  average.
                </dd>
              </div>

              <div className="min-w-0 border-t border-led-line pt-5">
                <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-led-slate">
                  Nothing without an owner
                </dt>
                <dd className="mt-2 text-sm leading-[1.65] text-led-slate">
                  A finding stays open as a case until someone is named, a due date
                  exists, and the outcome has been measured.
                </dd>
              </div>

              <div className="min-w-0 border-t border-led-line pt-5">
                <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-led-slate">
                  Evidence survives the conversation
                </dt>
                <dd className="mt-2 text-sm leading-[1.65] text-led-slate">
                  The record of what was decided, on what basis, and what happened
                  next is retained, so the same argument does not reopen every quarter.
                </dd>
              </div>
            </dl>
          </div>

          <div className="min-w-0">
            <DecisionPanel
              condition="Gross margin is 41.2%, down 1.8 points year over year."
              confidence={{ tone: "unverified", label: "Illustrative - pending reconciliation" }}
              meaning="The decline is concentrated in two job types and one branch, not spread evenly across the business."
              change="Warranty and callback cost rose 12% while revenue was flat in the same period."
              action="Re-price the two affected job types and put a callback review on the branch that is dragging."
              rationale="Margin is recovered by fixing the specific work that loses money, not by raising prices across the board."
              worth="$96K annualised at the current mix, visible within two quarters."
              proof="Gross margin on the two job types at the next close, measured against the same period last year."
              actions={[
                {
                  label: "See value recovery",
                  href: "/analytics/value-recovery",
                  variant: "primary",
                },
                {
                  label: "Open metric standard",
                  href: "/analytics/metric-standard",
                  variant: "secondary",
                },
              ]}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
