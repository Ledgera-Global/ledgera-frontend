import Link from "next/link";
import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { ECONOMIC_OUTCOMES } from "@/lib/home/homeContent";

// design-system.md §6.1 item 3 — three economic outcomes: financial control,
// profitability, enterprise value.
export function Outcomes() {
  return (
    <section className="bg-led-ivory" aria-labelledby="outcomes-heading">
      <Container className="led-section">
        <SectionHeading
          headingId="outcomes-heading"
          eyebrow="What changes"
          title="Three economic outcomes, not three dashboards."
          description="Ledgera is judged on whether cash is controlled, margin is recovered, and enterprise value is defensible."
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {ECONOMIC_OUTCOMES.map((outcome) => (
            <article
              key={outcome.title}
              className="flex min-w-0 flex-col rounded-[6px] border border-led-line bg-led-white p-6"
            >
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-led-slate">
                {outcome.eyebrow}
              </p>
              <h3 className="mt-3 text-[22px] font-semibold leading-[1.2] tracking-[-0.01em] text-led-graphite">
                {outcome.title}
              </h3>
              <p className="mt-4 text-sm leading-[1.65] text-led-slate">
                {outcome.body}
              </p>
              <p className="mt-5 border-t border-led-line pt-4 text-xs leading-[1.55] text-led-slate">
                {outcome.proof}
              </p>
              <Link
                href={outcome.href}
                className="mt-5 inline-flex min-h-[44px] items-center text-sm font-medium text-led-capital hover:text-led-forest"
              >
                {outcome.linkLabel}
              </Link>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
