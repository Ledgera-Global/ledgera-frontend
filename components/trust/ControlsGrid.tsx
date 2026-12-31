import { VerificationLink } from "./VerificationLink";
import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { trustControls, type TrustControl } from "@/lib/trust/content";

function ControlItem({ item }: { item: TrustControl }) {
  return (
    <li className="flex gap-3 text-sm leading-[1.65] text-led-slate">
      <svg
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className="mt-[3px] h-4 w-4 shrink-0 text-led-capital"
      >
        <path
          d="M3 8.5 6.5 12 13 4.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="min-w-0">
        {item.text}
        {item.verifyHref && item.verifyLabel ? (
          <>
            {". "}
            <VerificationLink href={item.verifyHref} label={item.verifyLabel} />
          </>
        ) : null}
      </span>
    </li>
  );
}

export function ControlsGrid() {
  return (
    <section
      aria-labelledby="controls-heading"
      className="border-b border-led-line"
    >
      <Container className="led-section">
        <SectionHeading
          headingId="controls-heading"
          eyebrow="Security controls"
          title="Controls in operation"
          description="Where a public read or internal evidence page can help verify a control, the claim links to it. These links do not turn a control statement into an independent audit attestation."
        />

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {trustControls.map((group) => (
            <article key={group.category} className="led-card p-6">
              <h3 className="text-lg font-semibold text-led-graphite">
                {group.category}
              </h3>
              <ul className="mt-5 space-y-4">
                {group.items.map((item) => (
                  <ControlItem key={item.text} item={item} />
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
