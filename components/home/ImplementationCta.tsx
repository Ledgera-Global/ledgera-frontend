import { Button } from "@/components/lids/Button";
import { Container } from "@/components/lids/Container";

type Path = {
  audience: string;
  action: string;
  href: string;
  variant: "onDark" | "onDarkOutline";
};

const PATHS: Path[] = [
  {
    audience: "Operators",
    action: "Request access",
    href: "/signup",
    variant: "onDark",
  },
  {
    audience: "Investors",
    action: "Institutional access",
    href: "/contact",
    variant: "onDarkOutline",
  },
  {
    audience: "Partners",
    action: "Partner with us",
    href: "/contact",
    variant: "onDarkOutline",
  },
];

// design-system.md §6.1 item 12 — implementation. Three named entry points, so
// the next step is never "get in touch" with no address.
export function ImplementationCta() {
  return (
    <section className="bg-led-deep" aria-labelledby="cta-heading">
      <Container className="led-section">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-16">
          <div className="min-w-0">
            <p className="led-eyebrow text-[#9FB0AA]">Get started</p>

            <h2 id="cta-heading" className="led-h2 mt-6 max-w-[34rem] text-led-ivory">
              The financial infrastructure layer for the service economy.
            </h2>

            <p className="mt-6 max-w-[38rem] text-base leading-[1.7] text-[#B9C6C1]">
              Implementation starts with the systems you already run on. We
              connect them, reconcile a first period, and walk you through what
              the record says before anything is automated.
            </p>

            <ul className="mt-10 flex flex-col gap-4 border-t border-[rgba(220,227,222,0.16)] pt-8 sm:flex-row sm:items-center sm:gap-10">
              <li className="flex min-w-0 items-baseline gap-3">
                <span className="led-tnum text-sm font-medium text-[#7E918B]">01</span>
                <span className="min-w-0 text-sm leading-[1.6] text-led-ivory">
                  Connect the systems of record
                </span>
              </li>
              <li className="flex min-w-0 items-baseline gap-3">
                <span className="led-tnum text-sm font-medium text-[#7E918B]">02</span>
                <span className="min-w-0 text-sm leading-[1.6] text-led-ivory">
                  Reconcile a first period
                </span>
              </li>
              <li className="flex min-w-0 items-baseline gap-3">
                <span className="led-tnum text-sm font-medium text-[#7E918B]">03</span>
                <span className="min-w-0 text-sm leading-[1.6] text-led-ivory">
                  Review the record together
                </span>
              </li>
            </ul>
          </div>

          <div className="min-w-0 rounded-[6px] border border-[rgba(220,227,222,0.16)] p-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#9FB0AA]">
              Choose your path
            </p>

            <ul className="mt-5 flex flex-col gap-5">
              {PATHS.map((path) => (
                <li key={path.audience} className="min-w-0">
                  <p className="text-sm font-medium text-led-ivory">{path.audience}</p>
                  <div className="mt-3">
                    <Button href={path.href} variant={path.variant}>
                      {path.action}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
