import Link from "next/link";
import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";

const links = [
  {
    title: "Privacy Policy",
    detail: "How Ledgera collects, uses, and protects data.",
    href: "/privacy",
    external: false,
  },
  {
    title: "Terms and EULA",
    detail: "Customer terms, data ownership, and acceptable use.",
    href: "/eula",
    external: false,
  },
  {
    title: "Security and DPA requests",
    detail: "security@ledgerahq.com - questionnaires, DPAs, and reports.",
    href: "mailto:security@ledgerahq.com",
    external: true,
  },
];

export function TrustDocumentation() {
  return (
    <section aria-labelledby="documentation-heading">
      <Container className="led-section">
        <SectionHeading
          headingId="documentation-heading"
          eyebrow="Documentation"
          title="Policies and security requests"
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {links.map((link) =>
            link.external ? (
              <a
                key={link.title}
                href={link.href}
                className="led-card min-w-0 p-6 transition-colors hover:border-led-capital"
              >
                <h3 className="text-base font-semibold text-led-graphite">
                  {link.title}
                </h3>
                <p className="mt-2 text-sm leading-[1.6] text-led-slate">
                  {link.detail}
                </p>
              </a>
            ) : (
              <Link
                key={link.title}
                href={link.href}
                className="led-card min-w-0 p-6 transition-colors hover:border-led-capital"
              >
                <h3 className="text-base font-semibold text-led-graphite">
                  {link.title}
                </h3>
                <p className="mt-2 text-sm leading-[1.6] text-led-slate">
                  {link.detail}
                </p>
              </Link>
            )
          )}
        </div>
      </Container>
    </section>
  );
}
