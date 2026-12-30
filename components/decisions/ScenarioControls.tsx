"use client";
import { useState } from "react";
import { Button } from "@/components/lids/Button";
import { SectionHeading } from "@/components/lids/SectionHeading";
import type { ScenarioDefinition } from "@/lib/types/decisions";

import {
    SCENARIO_TEMPLATES,
    buildScenario,
    type ScenarioTemplateId,
} from "@/lib/decisions/proposals";

interface ScenarioControlsProps {
    baselineDirectLabor: number | null;
    replaying: boolean;
    canSubmit: boolean;
    onReplay: (scenario: ScenarioDefinition) => Promise<void>;
}

const TEMPLATE_IDS = SCENARIO_TEMPLATES.map((template) => template.id);

export function ScenarioControls({
    baselineDirectLabor,
    replaying,
    canSubmit,
    onReplay,
}: ScenarioControlsProps) {
    const [templateId, setTemplateId] =
        useState<ScenarioTemplateId>("remove-labor-double-count");
    const [name, setName] = useState<string>(SCENARIO_TEMPLATES[0].label);
    const [assumption, setAssumption] = useState<string>(
        SCENARIO_TEMPLATES[0].assumption
    );
    const [basis, setBasis] = useState<string>(SCENARIO_TEMPLATES[0].basis);
    const [amount, setAmount] = useState("");
    const [error, setError] = useState<string | null>(null);
    const template = SCENARIO_TEMPLATES.find((item) => item.id === templateId)!;

    function selectTemplate(nextId: ScenarioTemplateId) {
        const next = SCENARIO_TEMPLATES.find((item) => item.id === nextId)!;
        setTemplateId(nextId);
        setName(next.label);
        setAssumption(next.assumption);
        setBasis(next.basis);
        setAmount("");
        setError(null);
    }

    function validateAmount(): string | null {
        if (templateId === "illustrative-uplift") return null;
        if (baselineDirectLabor === null || baselineDirectLabor <= 0) {
            return "No measured direct labour exists to remove.";
        }
        const value = Number(amount);
        if (!Number.isFinite(value) || value <= 0) {
            return "Enter a positive direct-labour amount.";
        }
        if (value > baselineDirectLabor) {
            return "The removal cannot exceed the measured direct-labour cost.";
        }
        return null;
    }

    async function submit() {
        const amountError = validateAmount();
        if (amountError) {
            setError(amountError);
            return;
        }
        const scenario = buildScenario(
            templateId,
            name,
            assumption,
            basis,
            Number(amount)
        );
        if (!scenario) {
            setError("Complete the scenario name and assumption before replaying.");
            return;
        }
        setError(null);
        await onReplay(scenario);
    }

    return (
        <section aria-labelledby="scenario-controls-heading" className="led-card p-6">
            <SectionHeading
                eyebrow="4. Replay an assumption"
                title="Test one change against the measured baseline"
                description="Scenario deltas use the same economic engine as actuals. Nothing is written to the ledger and the baseline is not replaced."
                headingId="scenario-controls-heading"
            />
            <form
                className="mt-6 grid gap-4 md:grid-cols-2"
                onSubmit={(event) => {
                    event.preventDefault();
                    if (canSubmit) void submit();
                }}
            >
                <label className="text-sm font-medium">
                    Scenario
                    <select
                        className="mt-2 min-h-11 w-full rounded-[4px] border border-led-line bg-led-white px-3 py-2"
                        value={templateId}
                        onChange={(event) =>
                            selectTemplate(event.target.value as ScenarioTemplateId)
                        }
                    >
                        {SCENARIO_TEMPLATES.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.label}
                            </option>
                        ))}
                    </select>
                </label>
                <label className="text-sm font-medium">
                    Scenario name
                    <input
                        className="mt-2 min-h-11 w-full rounded-[4px] border border-led-line bg-led-white px-3 py-2"
                        value={name}
                        maxLength={200}
                        onChange={(event) => setName(event.target.value)}
                    />
                </label>
                <label className="text-sm font-medium md:col-span-2">
                    Assumption
                    <textarea
                        className="mt-2 min-h-24 w-full rounded-[4px] border border-led-line bg-led-white px-3 py-2"
                        value={assumption}
                        maxLength={2000}
                        onChange={(event) => setAssumption(event.target.value)}
                    />
                </label>
                <label className="text-sm font-medium">
                    Basis
                    <input
                        className="mt-2 min-h-11 w-full rounded-[4px] border border-led-line bg-led-white px-3 py-2"
                        value={basis}
                        maxLength={2000}
                        onChange={(event) => setBasis(event.target.value)}
                    />
                </label>
                <label className="text-sm font-medium">
                    {templateId === "illustrative-uplift"
                        ? "Multiple movement (points)"
                        : "Direct labour to remove (USD)"}
                    <input
                        className="mt-2 min-h-11 w-full rounded-[4px] border border-led-line bg-led-white px-3 py-2"
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min={templateId === "illustrative-uplift" ? undefined : "0"}
                        max={
                            templateId === "remove-labor-double-count" &&
                            baselineDirectLabor !== null
                                ? baselineDirectLabor
                                : undefined
                        }
                        value={amount}
                        placeholder={template.id === "illustrative-uplift" ? "0.2" : "0.00"}
                        onChange={(event) => setAmount(event.target.value)}
                    />
                </label>
                <div className="md:col-span-2">
                    <Button type="submit" disabled={!canSubmit || replaying}>
                        {replaying ? "Replaying..." : "Replay scenario"}
                    </Button>
                    {!canSubmit && (
                        <p className="mt-3 text-sm text-led-slate">
                            Sign in to replay this scenario against your own measured baseline.
                        </p>
                    )}
                    {error && (
                        <p role="alert" className="mt-3 text-sm text-led-unfavorable">
                            {error}
                        </p>
                    )}
                    {!TEMPLATE_IDS.includes(templateId) && (
                        <p role="alert" className="mt-3 text-sm text-led-unfavorable">
                            Select a supported scenario.
                        </p>
                    )}
                </div>
            </form>
        </section>
    );
}
