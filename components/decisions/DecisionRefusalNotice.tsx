import type { DecisionActionReview } from "@/lib/types/decisions";

/** A server-side refusal is an answer, not a system failure. */
export function DecisionRefusalNotice({ review }: { review: DecisionActionReview }) {
    return (
        <section
            aria-labelledby="action-refused-heading"
            className="border border-led-attention bg-led-ivory p-6"
        >
            <p className="led-eyebrow">Action review refused</p>
            <h2 id="action-refused-heading" className="mt-3 text-2xl font-semibold">
                HTTP {review.httpStatus}: {review.code.replaceAll("_", " ")}
            </h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-led-graphite">{review.detail}</p>
            <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <div>
                    <dt className="led-eyebrow">Required authority</dt>
                    <dd className="mt-1">{review.required ?? "None established"}</dd>
                </div>
                <div>
                    <dt className="led-eyebrow">Held authority</dt>
                    <dd className="mt-1">{review.held ?? "None established"}</dd>
                </div>
            </dl>
            <p className="led-figure-note mt-4">
                The backend refused the review and performed no action. Correct the proposal or
                route it to a user with the required authority.
            </p>
        </section>
    );
}
