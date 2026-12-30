import { SectionHeading } from "@/components/lids/SectionHeading";
import { StatusPill } from "@/components/lids/StatusPill";
import type { StatusTone } from "@/components/lids/StatusPill";
import type { GapItem } from "@/lib/types/decisions";

function toneForGap(severity: GapItem["severity"]): StatusTone {
    if (severity === "unfavorable") return "unfavorable";
    if (severity === "attention") return "attention";
    return "info";
}

export function DecisionGapsSection({ gaps }: { gaps: GapItem[] }) {
    return (
        <section aria-labelledby="decision-gaps-heading" className="space-y-6">
            <SectionHeading
                eyebrow="5. What still needs evidence"
                title="Gaps that change the answer"
                description="These are the backend's named evidence gaps, constraints and counterevidence. Missing data stays missing."
                headingId="decision-gaps-heading"
            />

            {gaps.length === 0 ? (
                <div className="border border-led-line bg-led-white p-6">
                    <StatusPill tone="favorable">No gaps named</StatusPill>
                    <p className="mt-3 text-sm leading-6 text-led-slate">
                        The current read model did not name an unresolved evidence gap. This
                        is not a guarantee of completeness.
                    </p>
                </div>
            ) : (
                <ul className="grid gap-4 lg:grid-cols-2">
                    {gaps.map((gap) => (
                        <li key={gap.id} className="led-card p-6">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <p className="led-eyebrow">
                                    {gap.kind.replaceAll("_", " ")}
                                </p>
                                <StatusPill tone={toneForGap(gap.severity)}>
                                    {gap.severity}
                                </StatusPill>
                            </div>
                            <h3 className="mt-3 text-lg font-semibold leading-6">
                                {gap.label}
                            </h3>
                            <p className="mt-3 text-sm leading-6 text-led-slate">
                                {gap.detail}
                            </p>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
