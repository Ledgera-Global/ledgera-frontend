"use client";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  combineDataSources,
  readSourced,
  type DataSource,
} from "@/lib/dataProvenance";
import type {
  DecisionChainRead,
  OntologyReadModel,
} from "@/lib/types/institutional";

export type InstitutionalMode = "live" | "preview";

export interface InstitutionalReads {
  ontology: OntologyReadModel | null;
  decisions: DecisionChainRead | null;
  source: DataSource;
  loading: boolean;
  /** Company and mode for which the latest pair of reads completed. */
  settledTarget: string | null;
  refresh: () => Promise<void>;
}

function isOntology(value: unknown): value is OntologyReadModel {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<OntologyReadModel>;
  return (
    typeof candidate.companyId === "string" &&
    typeof candidate.generatedAt === "string" &&
    Array.isArray(candidate.entities) &&
    Array.isArray(candidate.facts) &&
    Array.isArray(candidate.claims) &&
    Array.isArray(candidate.reconstructions) &&
    Array.isArray(candidate.relationships) &&
    Array.isArray(candidate.observations) &&
    typeof candidate.coverage === "object" &&
    candidate.coverage !== null &&
    typeof candidate.graph === "object" &&
    candidate.graph !== null
  );
}

function isDecisionChain(value: unknown): value is DecisionChainRead {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<DecisionChainRead>;
  return (
    typeof candidate.companyId === "string" &&
    typeof candidate.count === "number" &&
    typeof candidate.storage === "string" &&
    Array.isArray(candidate.decisions) &&
    typeof candidate.chain === "object" &&
    candidate.chain !== null
  );
}

export function institutionalTargetKey(
  companyId: string,
  mode: InstitutionalMode
): string {
  return `${mode}:${companyId}`;
}

/**
 * Read both Phase 6 surfaces for one company.
 *
 * The two reads are deliberately combined with `combineDataSources`: one
 * unreadable source makes the screen unusable, and a preview can never be
 * presented as the customer's own records. `readSourced` has already refused
 * to turn a 401 into a preview.
 */
export function useInstitutionalReads(
  companyId: string | null,
  mode: InstitutionalMode
): InstitutionalReads {
  const [ontology, setOntology] = useState<OntologyReadModel | null>(null);
  const [decisions, setDecisions] = useState<DecisionChainRead | null>(null);
  const [source, setSource] = useState<DataSource>("unavailable");
  const [loading, setLoading] = useState(true);
  const [settledTarget, setSettledTarget] = useState<string | null>(null);
  const latest = useRef(0);
  const activeTarget = useRef<string | null>(null);

  const target = companyId
    ? institutionalTargetKey(companyId, mode)
    : null;

  const load = useCallback(async () => {
    const request = ++latest.current;

    if (!companyId || !target) {
      activeTarget.current = null;
      setOntology(null);
      setDecisions(null);
      setSource("unavailable");
      setSettledTarget(null);
      setLoading(false);
      return;
    }

    if (activeTarget.current !== target) {
      activeTarget.current = target;
      setOntology(null);
      setDecisions(null);
      setSource("unavailable");
      setSettledTarget(null);
    }

    setLoading(true);

    const encoded = encodeURIComponent(companyId);
    const [ontologyRead, decisionRead] = await Promise.all([
      readSourced<OntologyReadModel>(`/api/ontology/${encoded}`),
      readSourced<DecisionChainRead>(
        `/api/governance/${encoded}/decisions`
      ),
    ]);
    if (request !== latest.current) return;

    const expectedSource: DataSource =
      mode === "preview" ? "demo" : "live";
    const combined = combineDataSources([ontologyRead, decisionRead]);
    const usable =
      combined === expectedSource &&
      ontologyRead.data !== null &&
      isOntology(ontologyRead.data) &&
      ontologyRead.data.companyId === companyId &&
      decisionRead.data !== null &&
      isDecisionChain(decisionRead.data) &&
      decisionRead.data.companyId === companyId;

    setOntology(usable ? ontologyRead.data : null);
    setDecisions(usable ? decisionRead.data : null);
    setSource(usable ? expectedSource : "unavailable");
    setSettledTarget(target);
    setLoading(false);
  }, [companyId, mode, target]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 0);
    return () => {
      clearTimeout(timer);
      latest.current += 1;
    };
  }, [load]);

  const refresh = useCallback(async () => {
    await load();
  }, [load]);

  return {
    ontology,
    decisions,
    source,
    loading,
    settledTarget,
    refresh,
  };
}
