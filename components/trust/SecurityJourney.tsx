import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { securityJourney } from "@/lib/trust/content";

export function SecurityJourney() {
  return (
    <section
      aria-labelledby="journey-heading"
      className="border-b border-led-line bg-led-white"
    >
      <Container className="led-section">
        <SectionHeading
          headingId="journey-heading"
          eyebrow="Security journey"
          title="An append-only control record"
          description="Every milestone is dated and retained. Each entry mirrors SECURITY_IMPROVEMENT_LOG.md so the public record and the operating evidence stay aligned."
        />

        <ol className="mt-8 border-t border-led-line">
          {securityJourney.map((entry) => (
            <li
              key={entry.date + entry.title}
              className="grid gap-4 border-b border-led-line py-6 md:grid-cols-[minmax(0,9rem)_minmax(0,1fr)]"
            >
              <div>
                <p className="led-id text-led-forest">{entry.date}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.08em] text-led-slate">
                  {entry.category}
                </p>
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-semibold text-led-graphite">
                  {entry.title}
                </h3>
                <p className="mt-2 text-sm leading-[1.65] text-led-slate">
                  {entry.detail}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
