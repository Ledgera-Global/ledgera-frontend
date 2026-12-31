import { VerificationLink } from "./VerificationLink";
import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";

const paths = [
  {
    eyebrow: "Company-scoped evidence",
    title: "Institutional evidence read",
    body: "Facts, economic relationships, derived claims, reconstruction checks, and authority records for one company. Signed-out visitors see a labelled preview; a failed live read shows no substitute evidence.",
    href: "/analytics/institutional",
    label: "Inspect institutional evidence",
  },
  {
    eyebrow: "Authorization record",
    title: "Decision chain",
    body: "Recommendation, simulation, decision, authority, hashes, and any verified outcome that the read model actually contains. A missing outcome remains unmeasured; the page never invents one.",
    href: "/analytics/institutional#decision-chain-heading",
    label: "Inspect the decision chain",
  },
  {
    eyebrow: "Published definitions",
    title: "Metric standard",
    body: "Metric definitions and sealed snapshots are published by the backend. This is reference policy rather than tenant evidence; an empty or unavailable policy is not replaced by fabricated customer figures.",
    href: "/api/metric-standard/policy",
    label: "Read the metric policy",
  },
];

export function EvidencePaths() {
  return (
    <section
      id="evidence-surfaces"
      aria-labelledby="evidence-surfaces-heading"
      className="border-b border-led-line"
    >
      <Container className="led-section">
        <SectionHeading
          headingId="evidence-surfaces-heading"
          eyebrow="Checkable evidence"
          title="What you can verify yourself"
          description="These are the working reads behind the claims. Live company evidence requires an authorized session; the public preview is explicitly illustrative."
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {paths.map((path) => (
            <article
              key={path.title}
              className="led-card flex min-w-0 flex-col p-6"
            >
              <p className="led-eyebrow">{path.eyebrow}</p>
              <h3 className="mt-3 text-xl font-semibold text-led-graphite">
                {path.title}
              </h3>
              <p className="mt-3 text-sm leading-[1.65] text-led-slate">
                {path.body}
              </p>
              <div className="mt-auto pt-6">
                <VerificationLink href={path.href} label={path.label} />
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
