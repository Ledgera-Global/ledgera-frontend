import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { ARCHITECTURE_STAGES } from "@/lib/home/homeContent";

// design-system.md §6.1 item 8 — the architecture, told as five stages rather
// than a diagram. The systems of record stay exactly where they are.
export function Architecture() {
  return (
    <section className="bg-led-deep" aria-labelledby="architecture-heading">
      <Container className="led-section">
        <SectionHeading
          headingId="architecture-heading"
          eyebrow="Architecture"
          title="An intelligence layer above the systems you already run."
          description="Ledgera does not replace your general ledger, your field service platform, or your bank. It reads them, reconciles them, and states what they mean."
          onDark
        />

        <ol className="mt-12 border-t border-[rgba(220,227,222,0.16)]">
          {ARCHITECTURE_STAGES.map((stage) => (
            <li
              key={stage.step}
              className="min-w-0 border-b border-[rgba(220,227,222,0.16)] py-7"
            >
              <div className="grid gap-4 sm:grid-cols-[56px_minmax(0,14rem)_minmax(0,1fr)] sm:gap-8">
                <span className="led-tnum text-sm font-medium text-[#7E918B]">
                  {stage.step}
                </span>

                <h3 className="min-w-0 text-[19px] font-semibold leading-[1.3] tracking-[-0.01em] text-led-ivory">
                  {stage.title}
                </h3>

                <div className="min-w-0">
                  <p className="max-w-[38rem] text-sm leading-[1.65] text-[#B9C6C1]">
                    {stage.body}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {stage.examples.map((example) => (
                      <li
                        key={example}
                        className="rounded-[3px] border border-[rgba(220,227,222,0.18)] px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.08em] text-[#9FB0AA]"
                      >
                        {example}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <p className="mt-10 max-w-[46rem] text-sm leading-[1.7] text-[#B9C6C1]">
          AI is not the product. It is the engine that keeps the record current
          and finds where the money went, and everything it asserts is traceable
          back to a source system and a period.
        </p>
      </Container>
    </section>
  );
}
