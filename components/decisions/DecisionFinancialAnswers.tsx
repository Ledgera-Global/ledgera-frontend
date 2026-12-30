import { DataTable } from "@/components/lids/DataTable";
import { MetricCard } from "@/components/lids/MetricCard";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { StatusPill } from "@/components/lids/StatusPill";

import {
    deltaTone,
    formatMultiple,
    formatPercent,
    formatPoints,
    formatSignedUsd,
    formatUsd,
    proofLabel,
    proofTone,
    severityTone,
} from "@/lib/decisionDisplay";
import type {
    DecisionReadResponse,
    ProfitBridgeLine,
    SimulationReplay,
} from "@/lib/types/decisions";

function signedLineAmount(line: ProfitBridgeLine): string {
    if (line.amount === null) return "Not measured";
    if (line.operation === "subtract") return `−${formatUsd(Math.abs(line.amount))}`;
    return formatUsd(line.amount);
}

export function ProfitBridgeSection({
    model,
}: {
    model: DecisionReadResponse;
}) {
    const bridge = model.profitBridge;
    const coverage = bridge.coverage;
    return (
        <section aria-labelledby="profit-bridge-heading" className="space-y-6">
            <SectionHeading
                eyebrow="1. What happened to profit"
                title="The canonical profit bridge"
                description="One deterministic bridge from measured economic facts. No second frontend economic model is applied."
            />
            <div className="grid gap-4 md:grid-cols-3">
                <MetricCard
                    eyebrow="Operating earnings"
                    value={formatUsd(bridge.operatingEarnings)}
                    footnote={bridge.status === "quoted" ? "Quoted from measured facts" : "Refused"}
                />
                <MetricCard
                    eyebrow="Normalized EBITDA"
                    value={formatUsd(bridge.normalizedEbitda)}
                    footnote="Normalized only when the canonical engine can derive it"
                />
                <MetricCard
                    eyebrow="Required evidence"
                    value={`${coverage.measuredRequired}/${coverage.requiredTotal}`}
                    footnote={`${formatPercent(coverage.ratio * 100)} measured against a ${formatPercent(coverage.floor * 100)} floor`}
                />
            </div>
            {bridge.status === "refused" && (
                <div className="border-l-4 border-led-unfavorable bg-led-white p-5">
                    <StatusPill tone="unfavorable">Bridge refused</StatusPill>
                    <p className="mt-3 text-sm leading-6">{bridge.refusalReason}</p>
                </div>
            )}
            <DataTable
                caption="Measured profit bridge lines, in USD"
                columns={[
                    { key: "line", label: "Line" },
                    { key: "operation", label: "Operation" },
                    { key: "amount", label: "Amount (USD)", numeric: true },
                    { key: "facts", label: "Evidence facts", numeric: true },
                ]}
                rows={bridge.lines.map((line) => ({
                    id: line.key,
                    line: line.label,
                    operation: line.operation,
                    amount: signedLineAmount(line),
                    facts: line.factIds.length,
                }))}
            />
            <p className="led-figure-note">
                {coverage.sufficient
                    ? "The measured-evidence floor is satisfied. This is not a guarantee of correctness; it is the minimum evidence needed to quote the bridge."
                    : `Missing required facts: ${coverage.missingKeys.join(", ") || "none recorded"}.`}
            </p>
        </section>
    );
}

export function ProvableFiguresSection({
    model,
}: {
    model: DecisionReadResponse;
}) {
    return (
        <section aria-labelledby="provable-heading" className="space-y-6">
            <SectionHeading
                eyebrow="2. What can be proved"
                title="Claims that survive independent recomputation"
                description="A claim is shown with its proof status, its input facts, and what is missing. A claim that cannot be recomputed is not presented as audited."
            />
            <div className="grid gap-4 lg:grid-cols-2">
                {model.provableFigures.map((figure) => (
                    <article key={figure.claimId} className="led-card p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                                <p className="led-eyebrow">{figure.kind.replaceAll("_", " ")}</p>
                                <h3 className="mt-2 text-xl font-semibold">{figure.label}</h3>
                            </div>
                            <StatusPill tone={proofTone(figure.proofStatus)}>
                                {proofLabel(figure.proofStatus)}
                            </StatusPill>
                        </div>
                        <p className="led-figure mt-5 text-3xl leading-tight">
                            {formatUsd(figure.amount)}
                        </p>
                        <dl className="mt-5 space-y-3 text-sm">
                            <div>
                                <dt className="led-eyebrow">Claim status</dt>
                                <dd className="mt-1">{figure.claimStatus}</dd>
                            </div>
                            <div>
                                <dt className="led-eyebrow">Input facts</dt>
                                <dd className="mt-1 break-all font-mono text-xs">
                                    {figure.inputFactIds.join(", ") || "None recorded"}
                                </dd>
                            </div>
                            <div>
                                <dt className="led-eyebrow">Missing facts</dt>
                                <dd className="mt-1 break-all font-mono text-xs">
                                    {figure.missingFactIds.join(", ") || "None"}
                                </dd>
                            </div>
                        </dl>
                        {figure.failure && (
                            <p className="mt-4 border-l-2 border-led-attention pl-3 text-sm leading-6">
                                {figure.failure}
                            </p>
                        )}
                    </article>
                ))}
            </div>
        </section>
    );
}

export function ValuationSection({ model }: { model: DecisionReadResponse }) {
    const valuation = model.valuationAssumptions;
    return (
        <section aria-labelledby="valuation-heading" className="space-y-6">
            <SectionHeading
                eyebrow="3. What drives enterprise value"
                title="Valuation assumptions, never a promise"
                description="Measured drivers may adjust the illustrative multiple. Unmeasured drivers contribute zero, and their absence stays visible."
            />
            <div className="grid gap-4 md:grid-cols-3">
                <MetricCard
                    eyebrow="Applied multiple"
                    value={valuation.multipleStatus === "quoted" ? formatMultiple(valuation.appliedMultiple) : "Refused"}
                    footnote={
                        valuation.multipleStatus === "quoted"
                            ? `Range ${formatMultiple(valuation.rangeLow)} to ${formatMultiple(valuation.rangeHigh)}`
                            : valuation.refusalReason ?? "No multiple quoted"
                    }
                />
                <MetricCard
                    eyebrow="Multiple uplift"
                    value={formatPoints(valuation.upliftPoints)}
                    footnote="Illustrative movement, not a guaranteed outcome"
                />
                <MetricCard
                    eyebrow="Uplift value"
                    value={formatUsd(valuation.upliftValue)}
                    footnote="Modelled value at the applied multiple"
                />
            </div>
            <DataTable
                caption="Measured and unmeasured valuation drivers"
                columns={[
                    { key: "driver", label: "Driver" },
                    { key: "value", label: "Value", numeric: true },
                    { key: "measured", label: "Evidence" },
                    { key: "adjustment", label: "Adjustment", numeric: true },
                    { key: "rationale", label: "Why" },
                ]}
                rows={valuation.drivers.map((driver) => ({
                    id: driver.key,
                    driver: driver.label,
                    value: driver.display,
                    measured: (
                        <StatusPill tone={driver.measured ? "favorable" : "unverified"}>
                            {driver.measured ? "Measured" : "Not measured"}
                        </StatusPill>
                    ),
                    adjustment: formatPoints(driver.adjustment),
                    rationale: driver.rationale,
                }))}
            />
        </section>
    );
}

export function ScenarioSection({ replay }: { replay: SimulationReplay }) {
    return (
        <section aria-labelledby="scenario-heading" className="space-y-6">
            <SectionHeading
                eyebrow="4. What changes under an assumption"
                title={replay.scenarioName}
                description="A replay over the same facts. The measured baseline remains intact and no scenario output is persisted as a fact."
            />
            <div className="grid gap-4 md:grid-cols-3">
                {replay.calculations.map((calculation) => (
                    <MetricCard
                        key={calculation.metric}
                        eyebrow={calculation.label}
                        value={formatUsd(calculation.scenario)}
                        delta={{
                            label: formatSignedUsd(calculation.delta),
                            tone: deltaTone(calculation.delta),
                        }}
                        footnote={`Baseline ${formatUsd(calculation.baseline)}`}
                    />
                ))}
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
                <article className="led-card p-6">
                    <p className="led-eyebrow">Assumptions used in this replay</p>
                    <ul className="mt-4 space-y-4">
                        {replay.assumptions.map((assumption) => (
                            <li key={assumption.id} className="border-l-2 border-led-line pl-4">
                                <p className="text-sm leading-6">{assumption.statement}</p>
                                {assumption.basis && (
                                    <p className="led-figure-note mt-1">{assumption.basis}</p>
                                )}
                            </li>
                        ))}
                    </ul>
                </article>
                <article className="led-card p-6">
                    <p className="led-eyebrow">Confidence range</p>
                    <p className="mt-4 text-sm leading-6">{replay.confidenceRange.note}</p>
                    <dl className="mt-4 space-y-3 text-sm">
                        <div>
                            <dt className="led-eyebrow">Entry value range</dt>
                            <dd className="led-figure mt-1">
                                {replay.confidenceRange.entry
                                    ? `${formatUsd(replay.confidenceRange.entry.valueLow)} to ${formatUsd(replay.confidenceRange.entry.valueHigh)}`
                                    : "Not modelled"}
                            </dd>
                        </div>
                        <div>
                            <dt className="led-eyebrow">Exit value range</dt>
                            <dd className="led-figure mt-1">
                                {replay.confidenceRange.exit
                                    ? `${formatUsd(replay.confidenceRange.exit.valueLow)} to ${formatUsd(replay.confidenceRange.exit.valueHigh)}`
                                    : "Not modelled"}
                            </dd>
                        </div>
                        <div>
                            <dt className="led-eyebrow">Replay digest</dt>
                            <dd className="led-id mt-1 break-all">{replay.replayDigest}</dd>
                        </div>
                    </dl>
                    <p className="led-figure-note mt-4">
                        Persistence: facts written = {String(replay.persistence.factsWritten)};
                        relationships written = {String(replay.persistence.relationshipsWritten)}.
                    </p>
                </article>
            </div>
            {replay.reasoning.length > 0 && (
                <div className="space-y-3">
                    <p className="led-eyebrow">Constraint findings</p>
                    {replay.reasoning.map((finding) => (
                        <div
                            key={`${finding.constraintId}:${finding.subjectId}`}
                            className="flex flex-col gap-2 border border-led-line bg-led-white p-4 sm:flex-row sm:items-start sm:justify-between"
                        >
                            <div className="min-w-0">
                                <p className="font-mono text-xs">{finding.constraintId}</p>
                                <p className="mt-1 text-sm leading-6">{finding.message}</p>
                            </div>
                            <StatusPill tone={finding.severity === "hard" ? "unfavorable" : "attention"}>
                                {finding.severity}
                            </StatusPill>
                        </div>
                    ))}
                </div>
            )}
            {replay.counterevidence.items.length > 0 && (
                <div className="space-y-3">
                    <p className="led-eyebrow">Strongest evidence against the premise</p>
                    {replay.counterevidence.items.map((item) => (
                        <div
                            key={item.id}
                            className="flex flex-col gap-2 border border-led-line bg-led-white p-4 sm:flex-row sm:items-start sm:justify-between"
                        >
                            <p className="max-w-3xl text-sm leading-6">{item.statement}</p>
                            <StatusPill tone={severityTone(item.severity)}>{item.severity}</StatusPill>
                        </div>
                    ))}
                </div>
            )}
            {replay.secondOrder.length > 0 && (
                <div className="space-y-3">
                    <p className="led-eyebrow">Second-order effects</p>
                    {replay.secondOrder.map((effect) => (
                        <div key={effect.id} className="border border-led-line bg-led-white p-4">
                            <StatusPill tone={effect.status === "structural" ? "info" : "unverified"}>
                                {effect.status.replaceAll("_", " ")}
                            </StatusPill>
                            <p className="mt-3 text-sm leading-6">{effect.statement}</p>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
