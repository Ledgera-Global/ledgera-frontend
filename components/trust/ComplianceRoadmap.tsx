import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { roadmap, upcomingCommitments } from "@/lib/trust/content";

export function ComplianceRoadmap() {
  return (
    <section
      id="compliance-roadmap"
      aria-labelledby="compliance-roadmap-heading"
      className="border-b border-led-line bg-led-deep text-led-ivory"
    >
      <Container className="led-section">
        <SectionHeading
          headingId="compliance-roadmap-heading"
          eyebrow="Compliance roadmap"
          title="Roadmap items are not active attestations"
          description="Ledgera is building toward institutional-grade compliance. Each stage is tied to real customer requirements rather than a claim made ahead of the evidence."
          onDark
        />

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {roadmap.map((stage, index) => (
            <article
              key={stage.phase}
              className="min-w-0 rounded-[6px] border border-[rgba(220,227,222,0.16)] bg-[rgba(247,248,245,0.04)] p-6"
            >
              <p className="led-id text-[#9FB0AA]">
                {String(index + 1).padStart(2, "0")} / {stage.phase}
              </p>
              <h3 className="mt-4 text-lg font-semibold text-led-ivory">
                {stage.title}
              </h3>
              <p className="mt-3 text-sm leading-[1.65] text-[#B9C6C1]">
                {stage.detail}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-10 border-t border-[rgba(220,227,222,0.16)] pt-8">
          <h3 className="text-sm font-medium uppercase tracking-[0.1em] text-[#9FB0AA]">
            Committed next
          </h3>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {upcomingCommitments.map((commitment) => (
              <li
                key={commitment.month + commitment.title}
                className="min-w-0 rounded-[6px] border border-[rgba(220,227,222,0.16)] p-5"
              >
                <p className="led-id text-[#7AC9A6]">{commitment.month}</p>
                <p className="mt-3 text-sm font-medium text-led-ivory">
                  {commitment.title}
                </p>
                <p className="mt-2 text-sm leading-[1.6] text-[#B9C6C1]">
                  {commitment.detail}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
