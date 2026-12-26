import Link from "next/link";
import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";

type SystemCategory = {
  name: string;
  body: string;
};

// Categories rather than logos: a logo wall would imply connections that may
// not exist yet. Per-connector status lives on /integrations, which reads the
// live connector catalog.
const SYSTEM_CATEGORIES: SystemCategory[] = [
  { name: "General ledger", body: "Chart of accounts, trial balance, invoices, and bills." },
  { name: "Field service", body: "Jobs, dispatch, technicians, maintenance agreements." },
  { name: "Banking", body: "Balances, deposits, and outflows reconciled to the ledger." },
  { name: "Payroll", body: "Labour cost and headcount by employee and location." },
  { name: "CRM and marketing", body: "Pipeline, lead source, and spend to margin attribution." },
  { name: "Call intelligence", body: "Answered, missed, and unconverted calls by location." },
];

// design-system.md §6.1 item 10 — integrations, stated as categories with a
// pointer to the real per-connector status rather than a wall of logos.
export function IntegrationsStatus() {
  return (
    <section className="bg-led-ivory" aria-labelledby="integrations-heading">
      <Container className="led-section">
        <SectionHeading
          headingId="integrations-heading"
          eyebrow="Integrations"
          title="Built on the systems the business already runs."
          description="Ledgera reads from the systems of record rather than asking you to replace them. Which connector is live, and what it supplies, is listed on the Integrations page."
          aside={
            <Link
              href="/integrations"
              className="inline-flex min-h-[44px] items-center rounded-[4px] border border-led-line bg-led-white px-5 text-sm font-medium text-led-graphite hover:border-led-forest"
            >
              View connector status
            </Link>
          }
        />

        <ul className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {SYSTEM_CATEGORIES.map((category) => (
            <li key={category.name} className="min-w-0 border-t border-led-line pt-5">
              <h3 className="text-[17px] font-semibold leading-[1.3] text-led-graphite">
                {category.name}
              </h3>
              <p className="mt-2 text-sm leading-[1.65] text-led-slate">
                {category.body}
              </p>
            </li>
          ))}
        </ul>

        <p className="led-figure-note mt-10 max-w-[46rem]">
          Coverage is not a marketing claim: the Data coverage view shows which
          systems are connected for a given company, what each one supplied, and
          which economic questions the current coverage can and cannot answer.
        </p>
      </Container>
    </section>
  );
}
