import Link from "next/link";
import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { SECURITY_CONTROLS } from "@/lib/home/homeContent";

// design-system.md §6.1 item 11 — security and governance. Concrete controls,
// each one implemented in the platform, rather than a certification badge.
export function SecurityGovernance() {
  return (
    <section className="bg-led-ivory" aria-labelledby="security-heading">
      <Container className="led-section">
        <SectionHeading
          headingId="security-heading"
          eyebrow="Security and governance"
          title="Institutional data demands institutional controls."
          description="Financial and operational records are the most sensitive data an operating company holds. The platform is built to the standard a lender or an acquirer expects before data is shared."
          aside={
            <Link
              href="/trust"
              className="inline-flex min-h-[44px] items-center rounded-[4px] border border-led-line bg-led-white px-5 text-sm font-medium text-led-graphite hover:border-led-forest"
            >
              Read the trust centre
            </Link>
          }
        />

        <ul className="mt-12 grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {SECURITY_CONTROLS.map((control) => (
            <li key={control} className="flex min-w-0 items-start gap-4 border-t border-led-line pt-5">
              <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-led-capital" aria-hidden="true" />
              <span className="min-w-0 text-sm leading-[1.65] text-led-graphite">
                {control}
              </span>
            </li>
          ))}
        </ul>

        <p className="led-figure-note mt-10 max-w-[46rem]">
          Security documentation, access review records, and control evidence are
          maintained in the platform and provided to counterparties under NDA.
        </p>
      </Container>
    </section>
  );
}
