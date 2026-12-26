import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { INDUSTRY_QUESTIONS } from "@/lib/home/homeContent";

// design-system.md §6.1 item 9 — the questions this industry actually asks.
// Listed as questions, because the product's job is to answer them.
export function IndustryIntelligence() {
  return (
    <section className="bg-led-ivory" aria-labelledby="industry-heading">
      <Container className="led-section">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <SectionHeading
            headingId="industry-heading"
            eyebrow="Industry intelligence"
            title="Six questions that decide whether a contractor compounds or stalls."
            description="Home services and industrial services run on thin margins and heavy fixed cost. The answers are in the data long before the accountant finds them."
          />

          <ul className="min-w-0 divide-y divide-led-line border-y border-led-line">
            {INDUSTRY_QUESTIONS.map((question, index) => (
              <li key={question} className="flex min-w-0 items-start gap-5 py-6">
                <span className="led-tnum mt-1 shrink-0 text-sm font-medium text-led-slate">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="min-w-0 text-[17px] leading-[1.5] text-led-graphite sm:text-[19px]">
                  {question}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <p className="led-figure-note mt-10 max-w-[46rem]">
          Every question above is answered from connected source systems, and each
          answer names the period, the definition, and the records it was computed
          from. Where the data does not support an answer, Ledgera says so.
        </p>
      </Container>
    </section>
  );
}
