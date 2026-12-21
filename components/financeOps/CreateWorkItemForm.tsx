"use client";
import { useState } from "react";
import { createWorkItem } from "@/lib/financeOpsClient";
import { WORK_KINDS, WORK_KIND_LABELS } from "@/lib/types/financeOps";
import type { FinanceWorkKind } from "@/lib/types/financeOps";

import {
    Field,
    GhostButton,
    Notice,
    PrimaryButton,
    Select,
    TextArea,
    TextInput,
} from "@/components/internal/ui";

/** Raise a manual piece of financial work. */
export function CreateWorkItemForm({
    companyId,
    onCreated,
    onCancel,
}: {
    companyId: string;
    onCreated: () => void;
    onCancel: () => void;
}) {
    const [kind, setKind] = useState<FinanceWorkKind>("ar_collection");
    const [title, setTitle] = useState("");
    const [detail, setDetail] = useState("");
    const [amount, setAmount] = useState("");
    const [dueAt, setDueAt] = useState("");
    const [requiresApproval, setRequiresApproval] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function submit() {
        if (!title.trim()) {
            setError("A title is required.");
            return;
        }

        let amountCents: number | null = null;
        if (amount.trim()) {
            const parsed = Number(amount);
            if (!Number.isFinite(parsed) || parsed < 0) {
                setError("Amount must be a non-negative number.");
                return;
            }
            amountCents = Math.round(parsed * 100);
        }

        setBusy(true);
        setError(null);
        try {
            await createWorkItem(companyId, {
                kind,
                title: title.trim(),
                detail: detail.trim() || null,
                amountCents,
                dueAt: dueAt ? new Date(dueAt).toISOString() : null,
                requiresApproval,
            });
            onCreated();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Could not create the work item.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="rounded-2xl border border-white/10 bg-surface-950/40 p-5">
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Kind">
                    <Select
                        value={kind}
                        onChange={(event) => setKind(event.target.value as FinanceWorkKind)}
                    >
                        {WORK_KINDS.map((value) => (
                            <option key={value} value={value}>
                                {WORK_KIND_LABELS[value]}
                            </option>
                        ))}
                    </Select>
                </Field>

                <Field label="Due date" hint="Optional. Overdue work is flagged.">
                    <TextInput
                        type="date"
                        value={dueAt}
                        onChange={(event) => setDueAt(event.target.value)}
                    />
                </Field>
            </div>

            <div className="mt-4">
                <Field label="Title">
                    <TextInput
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="What needs doing"
                    />
                </Field>
            </div>

            <div className="mt-4">
                <Field label="Detail" hint="What the person doing the work needs to know.">
                    <TextArea
                        rows={3}
                        value={detail}
                        onChange={(event) => setDetail(event.target.value)}
                    />
                </Field>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Amount (USD)" hint="Optional. Never defaulted to zero.">
                    <TextInput
                        inputMode="decimal"
                        value={amount}
                        onChange={(event) => setAmount(event.target.value)}
                        placeholder="0.00"
                    />
                </Field>

                <label className="flex items-end gap-2 pb-2 text-sm text-surface-300">
                    <input
                        type="checkbox"
                        checked={requiresApproval}
                        onChange={(event) => setRequiresApproval(event.target.checked)}
                        className="h-4 w-4 rounded border-white/20 bg-surface-950"
                    />
                    A second person must approve this
                </label>
            </div>

            {error ? (
                <div className="mt-4">
                    <Notice tone="error">{error}</Notice>
                </div>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-2">
                <PrimaryButton type="button" onClick={() => void submit()} disabled={busy}>
                    {busy ? "Creating…" : "Create work item"}
                </PrimaryButton>
                <GhostButton type="button" onClick={onCancel} disabled={busy}>
                    Cancel
                </GhostButton>
            </div>
        </div>
    );
}
