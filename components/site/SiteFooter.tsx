import Link from "next/link";
import { LedgeraMark } from "./LedgeraMark";
import { Container } from "@/components/lids/Container";
import { PUBLIC_NAV } from "@/lib/navigation/publicNav";

const LEGAL_LINKS = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/eula" },
  { label: "Trust", href: "/trust" },
  { label: "Contact", href: "/contact" },
];

// design-system.md §6.1 item 13 — institutional footer. Every link resolves to
// a shipped route; the illustrative-data note is standing, not decorative.
export function SiteFooter() {
  return (
    <footer className="bg-led-deep text-led-ivory">
      <Container className="led-section">
        <div className="grid gap-10 border-b border-[rgba(220,227,222,0.16)] pb-12 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
          <div>
            <p className="flex items-center gap-2.5 text-[15px] font-semibold uppercase tracking-[0.14em] text-led-ivory">
              <LedgeraMark size={22} className="shrink-0" />
              <span>Ledgera Global</span>
            </p>
            <p className="mt-4 max-w-[24rem] text-sm leading-[1.65] text-[#B9C6C1]">
              Financial infrastructure for owner-operated companies: one
              reconciled record of cash, margin, and enterprise value, with the
              evidence behind every figure.
            </p>
          </div>

          <nav aria-label="Footer" className="min-w-0">
            <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {PUBLIC_NAV.map((category) => (
                <div key={category.label} className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#9FB0AA]">
                    {category.label}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {category.items.map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="text-sm leading-[1.5] text-[#D6DFDA] transition-colors hover:text-led-ivory"
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
        </div>

        <div className="flex flex-col gap-6 pt-8 lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-[#B9C6C1] transition-colors hover:text-led-ivory"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <p className="max-w-[46rem] text-xs leading-[1.6] text-[#8FA09A]">
            Ledgera Global Inc. Figures shown in product demonstrations are
            illustrative and require validated source data and management
            review. QuickBooks Online is live; other connectors are labelled by
            real status.
          </p>
        </div>
      </Container>
    </footer>
  );
}
