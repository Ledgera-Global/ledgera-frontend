import Link from "next/link";
import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { PERSONAS } from "@/lib/home/homeContent";

// design-system.md §6.1 item 7 — four audiences, one operating layer.
export function Personas() {
  return (
    <section className="bg-led-ivory" aria-labelledby="personas-heading">
      <Container className="led-section">
        <SectionHeading
          headingId="personas-heading"
          eyebrow="Who it is for"
          title="The operator and the institution read the same record."
          description="One reconciled source, rendered for whoever is asking: the owner in the field, the fund, the family office, or the acquirer."
        />

        <div className="mt-12 grid gap-px border border-led-line bg-led-line md:grid-cols-2">
          {PERSONAS.map((persona) => (
            <article key={persona.title} className="min-w-0 bg-led-ivory p-7 sm:p-9">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                <h3 className="text-[21px] font-semibold leading-[1.25] tracking-[-0.01em] text-led-graphite">
                  {persona.title}
                </h3>
                <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-led-slate">
                  {persona.tagline}
                </span>
              </div>

              <p className="mt-4 max-w-[34rem] text-sm leading-[1.7] text-led-slate">
                {persona.body}
              </p>

              <Link
                href={persona.href}
                className="mt-5 inline-flex min-h-[44px] items-center text-sm font-medium text-led-capital hover:text-led-forest"
              >
                {persona.linkLabel}
              </Link>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
