import type { StatusTone } from "@/components/lids/StatusPill";

import type {
    CounterevidenceItem,
    DecisionReadResponse,
    GapItem,
    SimulationRefusalCode,
} from "@/lib/types/decisions";

const USD = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
});

export function formatUsd(value: number | null): string {
    return value === null ? "Not measured" : USD.format(value);
}

export function formatSignedUsd(value: number | null): string {
    if (value === null) return "Not measured";
    return `${value > 0 ? "+" : value < 0 ? "−" : ""}${USD.format(Math.abs(value))}`;
}

export function formatPercent(value: number | null): string {
    return value === null ? "Not measured" : `${value.toFixed(1)}%`;
}

export function formatPoints(value: number, label = "points"): string {
    const sign = value > 0 ? "+" : value < 0 ? "−" : "";
    return `${sign}${Math.abs(value).toFixed(1)} ${label}`;
}

export function formatMultiple(value: number | null): string {
    return value === null ? "Not measured" : `${value.toFixed(1)}×`;
}

export function formatTimestamp(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "UTC",
    }) + " UTC";
}

export function deltaTone(value: number | null): StatusTone {
    if (value === null) return "unverified";
    if (value > 0) return "favorable";
    if (value < 0) return "unfavorable";
    return "info";
}

export function constraintTone(severity: "hard" | "soft"): StatusTone {
    return severity === "hard" ? "unfavorable" : "attention";
}

export function counterevidenceTone(
    severity: CounterevidenceItem["severity"]
): StatusTone {
    if (severity === "high") return "unfavorable";
    if (severity === "watch") return "attention";
    return "info";
}

export function proofLabel(status: string): string {
    return status.replaceAll("_", " ");
}

export function proofTone(status: string): StatusTone {
    if (status === "recomputed") return "favorable";
    if (status === "failed") return "unfavorable";
    if (status === "refused") return "attention";
    return "unverified";
}

export function severityTone(severity: "info" | "watch" | "high"): StatusTone {
    if (severity === "high") return "unfavorable";
    if (severity === "watch") return "attention";
    return "info";
}

export const REFUSAL_EXPLANATIONS: Record<SimulationRefusalCode, string> = {
    missing_scenario_identity: "The scenario needs a stable identifier and a name.",
    missing_assumptions:
        "Every modelled movement needs an explicit assumption before it can be replayed.",
    invalid_delta: "A supplied movement is not a finite number.",
    unknown_driver_delta:
        "The scenario references a valuation driver that does not exist.",
    driver_not_measured:
        "A scenario cannot move a driver that was not measured.",
    baseline_facts_unmeasured:
        "The required baseline facts are missing, so the replay has no defensible starting point.",
    invalid_uplift: "The exit-multiple movement must be a finite number.",
    constraint_violated:
        "A hard constraint refused the scenario. The disclosure cannot convert a refusal into an estimate.",
};

/**
 * Build a single, readable gap list from the read model. The UI never invents
 * missing values; it shows the backend's named missing drivers, facts, hard
 * constraints, and counterevidence.
 */
export function collectDecisionGaps(model: DecisionReadResponse): GapItem[] {
    const gaps: GapItem[] = [];
    const push = (gap: GapItem) => {
        if (!gaps.some((existing) => existing.id === gap.id)) gaps.push(gap);
    };

    if (!model.profitBridge.coverage.sufficient) {
        push({
            id: "profit-coverage",
            kind: "evidence",
            label: "Required profit evidence is below the floor",
            detail: `${model.profitBridge.coverage.measuredRequired} of ${model.profitBridge.coverage.requiredTotal} required facts are measured; the floor is ${(model.profitBridge.coverage.floor * 100).toFixed(0)}%. Missing: ${model.profitBridge.coverage.missingKeys.join(", ")}.`,
            severity: "unfavorable",
        });
    }

    for (const driver of model.valuationAssumptions.missingDrivers) {
        push({
            id: `driver:${driver}`,
            kind: "driver",
            label: `Driver not measured: ${driver.replaceAll("_", " ")}`,
            detail: "This driver makes no valuation adjustment because no measured value exists.",
            severity: "attention",
        });
    }

    for (const figure of model.provableFigures) {
        if (figure.claimStatus === "published" && figure.proofStatus === "recomputed") {
            continue;
        }
        push({
            id: `figure:${figure.claimId}`,
            kind: "evidence",
            label: figure.label,
            detail:
                figure.failure ??
                `The claim is ${proofLabel(figure.proofStatus)}. Missing fact ids: ${figure.missingFactIds.join(", ") || "none recorded"}.`,
            severity: figure.proofStatus === "failed" ? "unfavorable" : "attention",
        });
    }

    for (const exposure of model.exposures) {
        if (exposure.severity === "info") continue;
        push({
            id: exposure.id,
            kind: "evidence",
            label: exposure.title,
            detail: exposure.detail,
            severity: exposure.severity === "high" ? "unfavorable" : "attention",
        });
    }

    const scenario = model.scenario;
    if (scenario?.status === "refused") {
        push({
            id: `scenario:${scenario.code}`,
            kind: "constraint",
            label: `Scenario refused: ${scenario.code.replaceAll("_", " ")}`,
            detail: scenario.refusalReason,
            severity: "unfavorable",
        });
    } else if (scenario?.status === "replayed") {
        for (const finding of scenario.reasoning) {
            push({
                id: `constraint:${finding.constraintId}:${finding.subjectId}`,
                kind: "constraint",
                label: `${finding.severity} constraint: ${finding.constraintId.replaceAll("_", " ")}`,
                detail: finding.message,
                severity: finding.severity === "hard" ? "unfavorable" : "attention",
            });
        }
        for (const item of scenario.counterevidence.items) {
            if (item.kind === "no_adverse_evidence") continue;
            push({
                id: item.id,
                kind: "counterevidence",
                label: item.kind.replaceAll("_", " "),
                detail: item.statement,
                severity: item.severity === "high" ? "unfavorable" : "attention",
            });
        }
    }

    return gaps;
}
