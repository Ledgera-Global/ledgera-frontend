import Link from "next/link";
import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { FINANCIAL_CAPABILITIES } from "@/lib/home/homeContent";

// design-system.md §6.1 item 5 — financial intelligence. Six capabilities that
// make a number trustworthy: definition, coverage, freshness, causality,
// resolution, and exposure.
export function FinancialIntelligence() {
  return (
    <section className="bg-led-deep" aria-labelledby="intelligence-heading">
      <Container className="led-section">
        <SectionHeading
          headingId="intelligence-heading"
          eyebrow="Financial intelligence"
          title="A number is only useful if you can defend it."
          description="Definitions, coverage, and provenance are the product. Charts are the part on top."
          onDark
        />

        <ul className="mt-12 grid gap-px border border-[rgba(220,227,222,0.16)] bg-[rgba(220,227,222,0.16)] sm:grid-cols-2 lg:grid-cols-3">
          {FINANCIAL_CAPABILITIES.map((capability) => (
            <li key={capability.name} className="min-w-0 bg-led-deep">
              <Link
                href={capability.href}
                className="flex h-full min-w-0 flex-col gap-3 p-6 transition-colors hover:bg-[rgba(8,28,23,0.55)]"
              >
                <h3 className="text-[17px] font-semibold leading-[1.3] text-led-ivory">
                  {capability.name}
                </h3>
                <p className="text-sm leading-[1.65] text-[#B9C6C1]">
                  {capability.body}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
