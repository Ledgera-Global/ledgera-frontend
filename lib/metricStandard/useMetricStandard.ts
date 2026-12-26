"use client";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  combineDataSources,
  readSourced,
  type DataSource,
  type SourcedRead,
} from "@/lib/dataProvenance";
import type {
  LatestMetricRead,
  LatestMetricResponse,
  MetricPolicyResponse,
  MetricSnapshot,
  SnapshotVerification,
} from "@/lib/types/metricStandard";

/**
 * Data access for the metric standard screen.
 *
 * The distinction this hook exists to preserve: a metric with no quote on
 * record is a different thing from a metric whose quote could not be read.
 * The first means the platform has published nothing for this company and the
 * screen should say so plainly. The second means the screen does not know, and
 * printing "nothing on record" there would be a false statement about the
 * customer's own books. They are separate states, not one null.
 */

/** The company this screen reads. One place, so a selector has one place to change. */
const COMPANY_ID = "companyA";

export type QuoteState =
  /** No quote on record for this metric; `detail` carries the reason given. */
  | "none"
  /** A sealed snapshot was returned. */
  | "quoted"
  /** The read failed, so nothing is known either way. */
  | "unreadable";

export interface MetricStandardState {
  policy: MetricPolicyResponse;
  selectedId: string | null;
  selected: MetricPolicyResponse["policy"][number] | null;
  snapshot: MetricSnapshot | null;
  verification: SnapshotVerification | null;
  quoteState: QuoteState;
  quoteDetail: string | null;
  storage: string;
  source: DataSource;
  loading: boolean;
  loadingQuote: boolean;
  select: (metricId: string) => void;
}

const EMPTY_POLICY: MetricPolicyResponse = { policy: [], storage: "" };

export function useMetricStandard(): MetricStandardState {
  const [policy, setPolicy] = useState<MetricPolicyResponse>(EMPTY_POLICY);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<MetricSnapshot | null>(null);
  const [verification, setVerification] = useState<SnapshotVerification | null>(null);
  const [quoteState, setQuoteState] = useState<QuoteState>("none");
  const [quoteDetail, setQuoteDetail] = useState<string | null>(null);
  const [storage, setStorage] = useState("");
  const [policyRead, setPolicyRead] = useState<SourcedRead<unknown>>({
    data: null,
    source: "unavailable",
    status: null,
  });
  const [quoteRead, setQuoteRead] = useState<SourcedRead<unknown>>({
    data: null,
    source: "unavailable",
    status: null,
  });
  const [loading, setLoading] = useState(true);
  const [loadedQuoteFor, setLoadedQuoteFor] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const read = await readSourced<MetricPolicyResponse>(
        "/api/metric-standard/policy"
      );
      if (cancelled) return;

      setPolicyRead({ data: null, source: read.source, status: read.status });
      if (read.data !== null) {
        setPolicy(read.data);
        setStorage(read.data.storage);
        setSelectedId(read.data.policy[0]?.definition.id ?? null);
      }
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (selectedId === null) return;
    let cancelled = false;

    void (async () => {
      const read = await readSourced<LatestMetricResponse | LatestMetricRead>(
        `/api/metric-standard/${COMPANY_ID}/metrics/${encodeURIComponent(selectedId)}`
      );
      if (cancelled) return;

      setQuoteRead({ data: null, source: read.source, status: read.status });
      // Stamped with the metric the figure belongs to, so a response that lands
      // after the operator picked another metric cannot appear beneath the new
      // metric's heading.
      setLoadedQuoteFor(selectedId);

      if (read.data === null) {
        // Unknown, not empty. The previous figure is cleared rather than left
        // on screen, which would show one metric's number as another's.
        setSnapshot(null);
        setVerification(null);
        setQuoteState("unreadable");
        setQuoteDetail(null);
        return;
      }

      if (isAbsent(read.data)) {
        setSnapshot(null);
        setVerification(null);
        setQuoteState("none");
        setQuoteDetail(read.data.detail);
        return;
      }

      setSnapshot(read.data.snapshot);
      setVerification(read.data.verification);
      setStorage(read.data.storage);
      setQuoteState("quoted");
      setQuoteDetail(null);
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const selected = useMemo(
    () => policy.policy.find((entry) => entry.definition.id === selectedId) ?? null,
    [policy.policy, selectedId]
  );

  const select = useCallback((metricId: string) => {
    setSelectedId(metricId);
  }, []);

  // Derived, so selecting another metric shows the loading state on the same
  // render that swapped the heading, with no state written during the effect.
  const loadingQuote = selectedId !== null && loadedQuoteFor !== selectedId;

  const source = combineDataSources([policyRead, quoteRead]);

  return {
    policy,
    selectedId,
    selected,
    snapshot,
    verification,
    quoteState,
    quoteDetail,
    storage,
    source,
    loading,
    loadingQuote,
    select,
  };
}

/** Narrows the union: a payload carrying `found: false` is a stated absence. */
function isAbsent(
  payload: LatestMetricResponse | LatestMetricRead
): payload is LatestMetricRead {
  return "found" in payload && payload.found === false;
}
