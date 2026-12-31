import { VerificationLink } from "./VerificationLink";
import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { StatusPill } from "@/components/lids/StatusPill";
import { trustStatus } from "@/lib/trust/content";

export function TrustStatusGrid() {
  return (
    <section
      aria-labelledby="current-trust-status-heading"
      className="border-b border-led-line bg-led-white"
    >
      <Container className="led-section">
        <SectionHeading
          headingId="current-trust-status-heading"
          eyebrow="Current trust status"
          title="Active controls and explicit gaps"
          description="A green status describes an implemented control, not an independent audit opinion. A signed-out evidence page is a preview; it is not customer proof."
        />

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {trustStatus.map((item) => (
            <article
              key={item.label}
              className="flex min-w-0 flex-col rounded-[6px] border border-led-line bg-led-ivory p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold uppercase tracking-[0.1em] text-led-graphite">
                  {item.label}
                </h3>
                <StatusPill tone={item.tone}>{item.status}</StatusPill>
              </div>
              <p className="mt-4 text-sm leading-[1.65] text-led-slate">
                {item.detail}
              </p>
              <div className="mt-auto pt-5">
                <VerificationLink href={item.verifyHref} label={item.verifyLabel} />
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
