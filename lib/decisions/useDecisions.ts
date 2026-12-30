"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { readSourced, type DataSource } from "@/lib/dataProvenance";
import { collectDecisionGaps } from "@/lib/decisionDisplay";

import type {
  DecisionActionProposal,
  DecisionActionReview,
  DecisionReadResponse,
  GapItem,
  ScenarioDefinition,
  SimulationReadModel,
} from "@/lib/types/decisions";

const WRITE_TIMEOUT_MS = 20_000;

export type DecisionReadMode = "live" | "preview";

export interface DecisionWorkspaceState {
  model: DecisionReadResponse | null;
  gaps: GapItem[];
  source: DataSource;
  loading: boolean;
  /** Company and mode for which the latest read completed. */
  settledTarget: string | null;
  replaying: boolean;
  reviewing: boolean;
  actionReview: DecisionActionReview | null;
  actionReviewRefused: boolean;
  replayError: string | null;
  reviewError: string | null;
  replayScenario: (scenario: ScenarioDefinition) => Promise<void>;
  reviewAction: (proposal: DecisionActionProposal) => Promise<void>;
  clearActionReview: () => void;
  clearReplayError: () => void;
  clearReviewError: () => void;
  refresh: () => Promise<void>;
}

type ApiErrorBody = {
  error?: string;
  detail?: string;
  issues?: Array<{ path?: string; message?: string }>;
};

export function decisionTargetKey(
  companyId: string,
  mode: DecisionReadMode
): string {
  return `${mode}:${companyId}`;
}

function isReadModel(value: unknown): value is DecisionReadResponse {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<DecisionReadResponse>;
  return (
    typeof candidate.companyId === "string" &&
    typeof candidate.generatedAt === "string" &&
    typeof candidate.profitBridge === "object" &&
    candidate.profitBridge !== null &&
    typeof candidate.valuationAssumptions === "object" &&
    candidate.valuationAssumptions !== null &&
    Array.isArray(candidate.provableFigures) &&
    Array.isArray(candidate.exposures) &&
    (candidate.actionReview === null ||
      typeof candidate.actionReview === "object")
  );
}

function isSimulationReadModel(value: unknown): value is SimulationReadModel {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<SimulationReadModel>;
  const result = candidate.result;
  return (
    typeof candidate.companyId === "string" &&
    typeof candidate.generatedAt === "string" &&
    typeof result === "object" &&
    result !== null &&
    (result.status === "replayed" || result.status === "refused")
  );
}

function apiError(payload: unknown, status: number, fallback: string): string {
  if (typeof payload === "object" && payload !== null) {
    const body = payload as ApiErrorBody;
    const issue = body.issues?.find(
      (entry) => typeof entry.message === "string" && entry.message.trim()
    );
    if (issue?.message) return issue.message;
    if (typeof body.detail === "string" && body.detail.trim()) {
      return body.detail;
    }
    if (typeof body.error === "string" && body.error.trim()) {
      return body.error;
    }
  }
  return `${fallback} (HTTP ${status}).`;
}

async function postJson(
  url: string,
  body: unknown
): Promise<{ status: number; payload: unknown }> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(WRITE_TIMEOUT_MS),
  });
  const payload = (await response.json().catch(() => null)) as unknown;
  return { status: response.status, payload };
}

export function useDecisions(
  companyId: string | null,
  mode: DecisionReadMode
): DecisionWorkspaceState {
  const [model, setModel] = useState<DecisionReadResponse | null>(null);
  const [source, setSource] = useState<DataSource>("unavailable");
  const [loading, setLoading] = useState(true);
  const [settledTarget, setSettledTarget] = useState<string | null>(null);
  const [replaying, setReplaying] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [actionReview, setActionReview] = useState<DecisionActionReview | null>(
    null
  );
  const [actionReviewRefused, setActionReviewRefused] = useState(false);
  const [replayError, setReplayError] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const latestRead = useRef(0);
  const latestReplay = useRef(0);
  const latestReview = useRef(0);
  const activeTarget = useRef<string | null>(null);
  const scenarioDefinition = useRef<ScenarioDefinition | null>(null);

  const target = companyId ? decisionTargetKey(companyId, mode) : null;

  const clearOperationState = useCallback(() => {
    setActionReview(null);
    setActionReviewRefused(false);
    setReplayError(null);
    setReviewError(null);
  }, []);

  const load = useCallback(async () => {
    const request = ++latestRead.current;
    latestReplay.current += 1;
    latestReview.current += 1;
    setReplaying(false);
    setReviewing(false);

    if (!companyId || !target) {
      activeTarget.current = null;
      scenarioDefinition.current = null;
      setModel(null);
      setSource("unavailable");
      setSettledTarget(null);
      setLoading(false);
      clearOperationState();
      return;
    }

    if (activeTarget.current !== target) {
      activeTarget.current = target;
      scenarioDefinition.current = null;
      setModel(null);
      setSource("unavailable");
      setSettledTarget(null);
    }

    setLoading(true);
    clearOperationState();

    try {
      const read = await readSourced<DecisionReadResponse>(
        `/api/decisions/${encodeURIComponent(companyId)}`
      );
      if (request !== latestRead.current) return;

      const expectedSource: DataSource =
        mode === "preview" ? "demo" : "live";
      const readModel =
        read.data !== null &&
        read.source === expectedSource &&
        isReadModel(read.data)
          ? read.data
          : null;

      scenarioDefinition.current = null;
      setSource(readModel ? expectedSource : "unavailable");
      setModel(readModel);
      setSettledTarget(target);
    } finally {
      if (request === latestRead.current) setLoading(false);
    }
  }, [clearOperationState, companyId, mode, target]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    return () => {
      clearTimeout(timer);
      latestRead.current += 1;
      latestReplay.current += 1;
      latestReview.current += 1;
    };
  }, [load]);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  const replayScenario = useCallback(
    async (scenario: ScenarioDefinition) => {
      if (!companyId || mode !== "live") return;

      const request = ++latestReplay.current;
      latestReview.current += 1;
      scenarioDefinition.current = null;
      setReviewing(false);
      setReplaying(true);
      setReplayError(null);
      setActionReview(null);
      setActionReviewRefused(false);
      setReviewError(null);
      setModel((current) =>
        current ? { ...current, scenario: null } : current
      );

      try {
        const { status, payload } = await postJson(
          `/api/simulation/${encodeURIComponent(companyId)}`,
          { scenario }
        );
        if (request !== latestReplay.current) return;

        if (
          status >= 200 &&
          status < 300 &&
          isSimulationReadModel(payload) &&
          payload.companyId === companyId
        ) {
          setModel((current) =>
            current ? { ...current, scenario: payload.result } : current
          );
          scenarioDefinition.current = scenario;
          return;
        }

        setReplayError(
          apiError(payload, status, "The scenario could not be replayed")
        );
      } catch {
        if (request !== latestReplay.current) return;
        setReplayError("The backend did not respond to the scenario replay.");
      } finally {
        if (request === latestReplay.current) setReplaying(false);
      }
    },
    [companyId, mode]
  );

  const reviewAction = useCallback(
    async (proposal: DecisionActionProposal) => {
      if (!companyId || mode !== "live") return;

      const request = ++latestReview.current;
      latestReplay.current += 1;
      setReplaying(false);
      setReviewing(true);
      setReviewError(null);
      setActionReview(null);
      setActionReviewRefused(false);

      const scenario = scenarioDefinition.current;
      try {
        const { status, payload } = await postJson(
          `/api/decisions/${encodeURIComponent(companyId)}`,
          scenario ? { scenario, action: proposal } : { action: proposal }
        );
        if (request !== latestReview.current) return;

        // A domain refusal still carries the complete read model. Its 400,
        // 403 or 422 status belongs to actionReview, not to the transport.
        if (isReadModel(payload) && payload.companyId === companyId) {
          setModel(payload);
          setActionReview(payload.actionReview);
          setActionReviewRefused(payload.actionReview?.status === "refused");
          if (payload.actionReview === null) {
            setReviewError("The backend returned no action review.");
          } else if (
            payload.actionReview.status === "authorized" &&
            status !== 200
          ) {
            setReviewError(
              `The review was authorized but the response status was HTTP ${status}.`
            );
          }
          return;
        }

        setReviewError(
          apiError(payload, status, "The action review could not be completed")
        );
      } catch {
        if (request !== latestReview.current) return;
        setReviewError("The backend did not respond to the action review.");
      } finally {
        if (request === latestReview.current) setReviewing(false);
      }
    },
    [companyId, mode]
  );

  const clearActionReview = useCallback(() => {
    setActionReview(null);
    setActionReviewRefused(false);
    setReviewError(null);
  }, []);
  const clearReplayError = useCallback(() => setReplayError(null), []);
  const clearReviewError = useCallback(() => setReviewError(null), []);

  const gaps = useMemo(
    () => (model ? collectDecisionGaps(model) : []),
    [model]
  );

  return {
    model,
    gaps,
    source,
    loading,
    settledTarget,
    replaying,
    reviewing,
    actionReview,
    actionReviewRefused,
    replayError,
    reviewError,
    replayScenario,
    reviewAction,
    clearActionReview,
    clearReplayError,
    clearReviewError,
    refresh,
  };
}
