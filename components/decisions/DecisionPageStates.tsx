import { Container } from "@/components/lids/Container";

export function LoadingHeader() {
  return (
    <section className="bg-led-deep text-led-ivory">
      <Container className="py-16 md:py-20">
        <p className="led-eyebrow text-led-line">Decision intelligence</p>
        <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight md:text-5xl">
          What is measurable, what is refused, and what requires review.
        </h1>
        <p className="mt-5 text-base leading-7 text-led-line">
          Reading the canonical decision model.
        </p>
      </Container>
    </section>
  );
}

export function UnavailableHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="bg-led-deep text-led-ivory">
      <Container className="py-16 md:py-20">
        <p className="led-eyebrow text-led-line">Decision intelligence</p>
        <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-tight md:text-5xl">
          What is measurable, what is refused, and what requires review.
        </h1>
        <p className="mt-5 text-base leading-7 text-led-line">
          {signedIn
            ? "The live read model is unavailable, so no company figures are displayed."
            : "The illustrative preview is unavailable, so no figures are displayed."}
        </p>
      </Container>
    </section>
  );
}

export function LoadingBody() {
  return (
    <Container className="py-12 md:py-16">
      <div
        role="status"
        className="border border-led-line bg-led-white p-6 text-sm text-led-slate"
      >
        Loading the profit bridge, proof states, valuation assumptions and
        evidence gaps.
      </div>
    </Container>
  );
}
