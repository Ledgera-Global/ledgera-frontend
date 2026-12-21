"use client";
import { useState } from "react";
import { StatusPill, statusTone } from "@/components/financeOps/primitives";
import { GhostButton, Notice, PrimaryButton, TextArea, TextInput } from "@/components/internal/ui";
import { actOnCloseTask } from "@/lib/financeOpsClient";
import { availableCloseTaskActions, closeStatusLabel } from "@/lib/financeOpsDisplay";
import type { CloseTaskAction, CloseTaskView, FinanceOpsRole } from "@/lib/types/financeOps";

/** One checklist row for a monthly close. */
export function CloseTaskRow({
    companyId,
    periodId,
    task,
    role,
    periodClosed,
    onChanged,
}: {
    companyId: string;
    periodId: string;
    task: CloseTaskView;
    role: FinanceOpsRole;
    periodClosed: boolean;
    onChanged: () => void;
}) {
    const [pending, setPending] = useState<string | null>(null);
    const [note, setNote] = useState("");
    const [evidenceUri, setEvidenceUri] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const actions = periodClosed ? [] : availableCloseTaskActions(task, role);
    const needsEvidence = pending === "complete";
    const needsNote = pending === "waive";

    async function run(action: CloseTaskAction) {
        if (needsNote && !note.trim()) {
            setError("A reason is required to waive a close task.");
            return;
        }
        if (needsEvidence && !evidenceUri.trim()) {
            setError("Evidence is required to complete a close task.");
            return;
        }

        setBusy(true);
        setError(null);
        try {
            await actOnCloseTask(companyId, periodId, task.id, action, {
                note: note.trim() || null,
                evidenceUri: evidenceUri.trim() || null,
            });
            setPending(null);
            setNote("");
            setEvidenceUri("");
            onChanged();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not update the close task.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <li className="rounded-2xl border border-white/10 bg-surface-950/40 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-white">{task.label}</p>
                    <p className="mt-1 text-xs text-surface-400">
                        {task.required ? "Required" : "Optional"}
                        {task.evidenceUri ? ` · evidence ${task.evidenceUri}` : ""}
                    </p>
                    {task.note ? (
                        <p className="mt-2 text-xs leading-relaxed text-surface-400">{task.note}</p>
                    ) : null}
                </div>
                <StatusPill label={closeStatusLabel(task.status)} tone={statusTone(task.status)} />
            </div>

            {actions.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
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
            ) : null}

            {pending ? (
                <div className="mt-3 rounded-xl border border-white/10 bg-surface-950/60 p-3">
                    {needsNote ? (
                        <label className="block">
                            <span className="mb-1.5 block text-xs text-surface-400">
                                Why this task was not performed
                            </span>
                            <TextArea
                                rows={3}
                                value={note}
                                onChange={(event) => setNote(event.target.value)}
                            />
                        </label>
                    ) : null}

                    {needsEvidence ? (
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
                            onClick={() => void run(pending as CloseTaskAction)}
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
        </li>
    );
}
