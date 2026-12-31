import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";

const layers = [
  {
    name: "Customer",
    detail: "Browser and API clients",
  },
  {
    name: "Vercel + Supabase Edge",
    detail: "TLS, CDN, authentication",
    accent: true,
  },
  {
    name: "Railway API",
    detail: "Rate limits and tenant isolation",
  },
  {
    name: "Encrypted PostgreSQL",
    detail: "US region with encrypted backups",
  },
];

const tags = [
  "AES-256-GCM credential encryption",
  "BigQuery analytics warehouse (US)",
  "Sentry error monitoring",
];

export function ArchitectureMap() {
  return (
    <section
      aria-labelledby="architecture-heading"
      className="border-b border-led-line bg-led-white"
    >
      <Container className="led-section">
        <SectionHeading
          headingId="architecture-heading"
          eyebrow="Data architecture"
          title="US-hosted processing with clear boundaries"
          description="Customer systems of record remain at the customer. Ledgera connects to ServiceTitan, QuickBooks, payroll, and banking providers over authenticated, encrypted integrations."
        />

        <ol className="mt-8 grid gap-3 md:grid-cols-4">
          {layers.map((layer, index) => (
            <li
              key={layer.name}
              className={`min-w-0 rounded-[6px] border bg-led-ivory p-5 ${
                layer.accent ? "border-led-capital" : "border-led-line"
              }`}
            >
              <p className="led-id text-led-slate">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-3 text-base font-semibold text-led-graphite">
                {layer.name}
              </h3>
              <p className="mt-2 text-sm leading-[1.6] text-led-slate">
                {layer.detail}
              </p>
            </li>
          ))}
        </ol>

        <ul className="mt-5 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li
              key={tag}
              className="rounded-[4px] border border-led-line bg-led-ivory px-3 py-2 text-xs text-led-slate"
            >
              {tag}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
