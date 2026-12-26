import Link from "next/link";
import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { DEMO_STATIONS } from "@/lib/home/homeContent";

// design-system.md §6.1 item 4 — the walkthrough. Answers are ordered by the
// moment the question is actually asked, not by module name.
export function ProductDemo() {
  return (
    <section className="bg-led-ivory" aria-labelledby="walkthrough-heading">
      <Container className="led-section">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <SectionHeading
            headingId="walkthrough-heading"
            eyebrow="The walkthrough"
            title="The question you already have, answered with your own numbers."
            description="Not a tour of menus. Four moments in a quarter, each with the answer and the page it lives on."
          />

          <ol className="min-w-0 divide-y divide-led-line border-y border-led-line">
            {DEMO_STATIONS.map((station, index) => (
              <li key={station.label} className="min-w-0 py-7 first:pt-0 last:pb-0">
                <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
                  <span className="led-tnum shrink-0 text-sm font-medium text-led-slate">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-led-slate">
                      {station.label}
                    </p>
                    <h3 className="mt-2 text-[19px] font-semibold leading-[1.3] tracking-[-0.01em] text-led-graphite">
                      {station.question}
                    </h3>
                    <p className="mt-3 text-sm leading-[1.65] text-led-slate">
                      {station.answer}
                    </p>
                    <Link
                      href={station.href}
                      className="mt-4 inline-flex min-h-[44px] items-center text-sm font-medium text-led-capital hover:text-led-forest"
                    >
                      {station.linkLabel}
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
