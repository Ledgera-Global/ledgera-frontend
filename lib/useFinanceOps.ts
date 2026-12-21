"use client";
import { useCallback, useEffect, useState } from "react";
import { FinanceOpsApiError } from "./financeOpsClient";

export interface AsyncState<T> {
    data: T | null;
    error: string | null;
    loading: boolean;
    reload: () => void;
}

/**
 * Load async data for a finance-ops screen.
 *
 * A failure becomes an explicit error state; there is no fallback data. An
 * operator must not see an empty queue or a zero balance because the backend
 * was unreachable.
 */
export function useFinanceOps<T>(
    loader: () => Promise<T>,
    deps: readonly unknown[]
): AsyncState<T> {
    const [data, setData] = useState<T | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [nonce, setNonce] = useState(0);

    const reload = useCallback(() => setNonce((value) => value + 1), []);

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setLoading(true);
            setError(null);
            try {
                const result = await loader();
                if (cancelled) return;
                setData(result);
            } catch (err) {
                if (cancelled) return;
                setError(
                    err instanceof FinanceOpsApiError
                        ? err.message
                        : err instanceof Error
                          ? err.message
                          : "Could not load this view."
                );
                setData(null);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        void load();

        return () => {
            cancelled = true;
        };
        // The caller owns the dependency list; loader is intentionally omitted.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [...deps, nonce]);

    return { data, error, loading, reload };
}
