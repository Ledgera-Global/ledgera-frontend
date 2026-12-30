import { StatusPill } from "@/components/lids/StatusPill";
import { REFUSAL_EXPLANATIONS } from "@/lib/decisionDisplay";
import type { SimulationRefusal } from "@/lib/types/decisions";

/** A scenario refusal is a real answer, not a transport failure. */
export function ScenarioRefusalNotice({
    refusal,
}: {
    refusal: SimulationRefusal;
}) {
    return (
        <section
            aria-labelledby="scenario-refused-heading"
            className="border border-led-attention bg-led-ivory p-6"
        >
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="led-eyebrow">Scenario replay refused</p>
                    <h2
                        id="scenario-refused-heading"
                        className="mt-3 text-2xl font-semibold"
                    >
                        {refusal.code.replaceAll("_", " ")}
                    </h2>
                </div>
                <StatusPill tone="attention">No scenario computed</StatusPill>
            </div>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-led-graphite">
                {refusal.refusalReason}
            </p>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-led-slate">
                {REFUSAL_EXPLANATIONS[refusal.code]}
            </p>
            {refusal.constraintId && (
                <p className="mt-3 font-mono text-xs">
                    Constraint: {refusal.constraintId}
                </p>
            )}
            {refusal.violations.length > 0 && (
                <ul className="mt-4 space-y-3">
                    {refusal.violations.map((finding) => (
                        <li
                            key={`${finding.constraintId}:${finding.subjectId}`}
                            className="border-l-2 border-led-attention pl-3 text-sm leading-6"
                        >
                            <span className="font-medium">
                                {finding.severity}
                            </span>{" "}
                            {finding.message}
                        </li>
                    ))}
                </ul>
            )}
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                    <dt className="led-eyebrow">Replay digest</dt>
                    <dd className="led-id mt-1 break-all">
                        {refusal.replayDigest}
                    </dd>
                </div>
                <div>
                    <dt className="led-eyebrow">Affected evidence</dt>
                    <dd className="mt-1">
                        {refusal.affectedFactIds.length} facts,{" "}
                        {refusal.affectedEntities.length} entities,{" "}
                        {refusal.affectedRelationshipIds.length} relationships
                    </dd>
                </div>
            </dl>
            <p className="led-figure-note mt-4">
                The backend refused to compute this scenario and wrote nothing.
                The measured baseline is unchanged.
            </p>
        </section>
    );
}
