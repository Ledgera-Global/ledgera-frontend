"use client";
import AppHeader from "@/components/layouts/AppHeader";
import Link from "next/link";
import { ActionReviewPanel } from "@/components/decisions/ActionReviewPanel";
import { DecisionGapsSection } from "@/components/decisions/DecisionGapsSection";
import { DecisionHeader } from "@/components/decisions/DecisionHeader";
import { ScenarioControls } from "@/components/decisions/ScenarioControls";
import { ScenarioRefusalNotice } from "@/components/decisions/ScenarioRefusalNotice";
import { Container } from "@/components/lids/Container";
import { useAuth } from "@/lib/auth-context";
import { DECISIONS_DEMO } from "@/lib/data/decisionsDemo";
import type { DecisionReadResponse } from "@/lib/types/decisions";

import {
  ClaimReasoningSection,
  ScopeAndProvenance,
} from "@/components/decisions/DecisionScope";
import {
  LoadingBody,
  LoadingHeader,
  UnavailableHeader,
} from "@/components/decisions/DecisionPageStates";
import {
  DataSourceStatement,
  OperationError,
  UnavailableBody,
} from "@/components/decisions/DecisionUnavailable";
import {
  ProfitBridgeSection,
  ProvableFiguresSection,
  ScenarioSection,
  ValuationSection,
} from "@/components/decisions/DecisionFinancialAnswers";
import {
  decisionTargetKey,
  useDecisions,
  type DecisionReadMode,
} from "@/lib/decisions/useDecisions";

const PREVIEW_COMPANY_ID = DECISIONS_DEMO.companyId;

function directLaborAmount(model: DecisionReadResponse): number | null {
  const line = model.profitBridge.lines.find(
    (candidate) => candidate.key === "direct_labor_cost"
  );
  return line?.amount ?? null;
}

export default function DecisionIntelligencePage() {
  const { user, loading: authLoading } = useAuth();
  const mode: DecisionReadMode = user ? "live" : "preview";
  const companyId = authLoading ? null : user?.companyId ?? PREVIEW_COMPANY_ID;
  const target = companyId ? decisionTargetKey(companyId, mode) : null;
  const workspace = useDecisions(companyId, mode);
  const { model, source, loading } = workspace;
  const canSubmit = !authLoading && user !== null && mode === "live";
  const isInitialLoad =
    authLoading || (target !== null && workspace.settledTarget !== target);

  return (
    <div className="min-h-screen bg-led-ivory text-led-graphite">
      <AppHeader currentHref="/analytics/decisions" />

      <div className="pt-16">
        {model !== null ? (
          <DecisionHeader
            companyId={model.companyId}
            data={model}
            source={source}
            isRefetching={loading}
            onRefresh={() => void workspace.refresh()}
          />
        ) : isInitialLoad ? (
          <LoadingHeader />
        ) : (
          <UnavailableHeader signedIn={user !== null} />
        )}

        <main>
          {isInitialLoad ? (
            <LoadingBody />
          ) : model === null ? (
            <UnavailableBody
              signedIn={user !== null}
              preview={mode === "preview"}
              onRetry={() => void workspace.refresh()}
            />
          ) : (
            <>
              <DataSourceStatement source={source} />
              <Container className="space-y-20 py-12 md:py-16">
                <ProfitBridgeSection model={model} />
                <ProvableFiguresSection model={model} />
                <ClaimReasoningSection reasoning={model.claimReasoning ?? []} />
                <ValuationSection model={model} />

                <div className="space-y-8">
                  <ScenarioControls
                    baselineDirectLabor={directLaborAmount(model)}
                    replaying={workspace.replaying}
                    canSubmit={canSubmit}
                    onReplay={workspace.replayScenario}
                  />
                  {workspace.replayError && (
                    <OperationError
                      message={workspace.replayError}
                      onDismiss={workspace.clearReplayError}
                    />
                  )}
                  {model.scenario?.status === "refused" && (
                    <ScenarioRefusalNotice refusal={model.scenario} />
                  )}
                  {model.scenario?.status === "replayed" && (
                    <ScenarioSection replay={model.scenario} />
                  )}
                </div>

                <ActionReviewPanel
                  reviewing={workspace.reviewing}
                  review={workspace.actionReview}
                  refused={workspace.actionReviewRefused}
                  canSubmit={canSubmit}
                  onReview={workspace.reviewAction}
                  onClear={workspace.clearActionReview}
                />
                {workspace.reviewError && (
                  <OperationError
                    message={workspace.reviewError}
                    onDismiss={workspace.clearReviewError}
                  />
                )}

                <DecisionGapsSection gaps={workspace.gaps} />
                <ScopeAndProvenance
                  counterevidence={model.counterevidence ?? null}
                />
              </Container>
            </>
          )}
        </main>

        <footer className="border-t border-led-line">
          <Container className="flex flex-col gap-4 py-8 text-sm text-led-slate sm:flex-row sm:items-center sm:justify-between">
            <p>
              Read models only. No action is executed from this workspace and no
              scenario replaces the measured baseline.
            </p>
            <Link
              href="/analytics"
              className="font-medium text-led-forest hover:text-led-capital"
            >
              Back to analytics
            </Link>
          </Container>
        </footer>
      </div>
    </div>
  );
}
