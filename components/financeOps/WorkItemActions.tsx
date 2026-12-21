"use client";
import { useState } from "react";
import { GhostButton, Notice, PrimaryButton, TextArea, TextInput } from "@/components/internal/ui";
import { actOnWorkItem } from "@/lib/financeOpsClient";
import { availableWorkActions } from "@/lib/financeOpsDisplay";
import type { FinanceOpsRole, WorkAction, WorkItemView } from "@/lib/types/financeOps";

/** Actions the server will actually accept for this item and caller. */
export function WorkItemActions({
    companyId,
    item,
    role,
    currentUserId,
    onChanged,
}: {
    companyId: string;
    item: WorkItemView;
    role: FinanceOpsRole;
    currentUserId: string;
    onChanged: () => void;
}) {
    const [pending, setPending] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [note, setNote] = useState("");
    const [evidenceUri, setEvidenceUri] = useState("");

    const isPreparer =
        item.completedByUserId === currentUserId || item.assignedToUserId === currentUserId;
    const actions = availableWorkActions(item, role, isPreparer);

    if (actions.length === 0) return null;

    function requirements(action: string): { note: boolean; evidence: boolean } {
        switch (action) {
            case "block":
            case "reject":
                return { note: true, evidence: false };
            case "submit":
                return { note: true, evidence: false };
            case "complete":
                return { note: true, evidence: true };
            case "waive":
                return { note: true, evidence: false };
            default:
                return { note: false, evidence: false };
        }
    }

    async function run(action: WorkAction) {
        const needs = requirements(action);
        if (needs.note && !note.trim()) {
            setError("A note is required for this action.");
            return;
        }
        if (needs.evidence && !evidenceUri.trim()) {
            setError("Evidence is required to complete this work.");
            return;
        }

        setBusy(true);
        setError(null);
        try {
            await actOnWorkItem(companyId, item.id, action, {
                note: note.trim() || null,
                resolutionNote: needs.note ? note.trim() || null : null,
                evidenceUri: evidenceUri.trim() || null,
            });
            setPending(null);
            setNote("");
            setEvidenceUri("");
            onChanged();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not update the work item.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="mt-4 space-y-3">
            <div className="flex flex-wrap gap-2">
                {actions.map((entry) =>
                    entry.tone === "primary" ? (
                        <PrimaryButton
                            key={entry.action}
                            type="button"
                            onClick={() => setPending(entry.action)}
                            disabled={busy}
                        >
                            {entry.label}
                        </PrimaryButton>
                    ) : (
                        <GhostButton
                            key={entry.action}
                            type="button"
                            onClick={() => setPending(entry.action)}
                            disabled={busy}
                        >
                            {entry.label}
                        </GhostButton>
                    )
                )}
            </div>

            {pending ? (
                <div className="rounded-2xl border border-white/10 bg-surface-950/60 p-4">
                    <p className="text-xs font-medium text-surface-200">
                        {actions.find((entry) => entry.action === pending)?.label}
                    </p>

                    {requirements(pending).note ? (
                        <label className="mt-3 block">
                            <span className="mb-1.5 block text-xs text-surface-400">
                                {pending === "reject"
                                    ? "Why this is going back to the preparer"
                                    : pending === "waive"
                                      ? "Why this work was not performed"
                                      : pending === "block"
                                        ? "What is blocking this work"
                                        : "What was done"}
                            </span>
                            <TextArea
                                rows={3}
                                value={note}
                                onChange={(event) => setNote(event.target.value)}
                            />
                        </label>
                    ) : null}

                    {requirements(pending).evidence ? (
                        <label className="mt-3 block">
                            <span className="mb-1.5 block text-xs text-surface-400">
                                Evidence (link or reference)
                            </span>
                            <TextInput
                                value={evidenceUri}
                                onChange={(event) => setEvidenceUri(event.target.value)}
                                placeholder="https://…"
                            />
                        </label>
                    ) : null}

                    {error ? (
                        <div className="mt-3">
                            <Notice tone="error">{error}</Notice>
                        </div>
                    ) : null}

                    <div className="mt-3 flex flex-wrap gap-2">
                        <PrimaryButton
                            type="button"
                            onClick={() => void run(pending as WorkAction)}
                            disabled={busy}
                        >
                            {busy ? "Saving…" : "Confirm"}
                        </PrimaryButton>
                        <GhostButton
                            type="button"
                            onClick={() => {
                                setPending(null);
                                setError(null);
                            }}
                            disabled={busy}
                        >
                            Cancel
                        </GhostButton>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
