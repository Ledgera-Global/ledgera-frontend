import { SectionHeading } from "@/components/lids/SectionHeading";
import { StatusPill } from "@/components/lids/StatusPill";

import {
  authorityLabel,
  formatAmount,
  shortHash,
} from "@/lib/institutionalDisplay";
import type {
  DecisionChainRead,
  DecisionRecord,
} from "@/lib/types/institutional";

function verifiedOutcome(decision: DecisionRecord): string {
  const outcome = decision.recommendation.verifiedOutcome;
  return typeof outcome === "string" && outcome.length > 0
    ? outcome
    : "No verified outcome is recorded on this decision.";
}

function DecisionCard({ decision }: { decision: DecisionRecord }) {
  return (
    <article className="led-card space-y-5 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="led-id">Sequence {decision.sequence}</p>
          <h3 className="mt-2 text-xl font-semibold">{decision.action}</h3>
          <p className="mt-1 text-sm text-led-slate">
            {decision.actorKind} {decision.actorId} · {decision.decidedAt}
          </p>
        </div>
        <div className="text-right">
          <p className="led-figure text-2xl">
            {formatAmount(
              decision.amountCents === null
                ? null
                : decision.amountCents / 100,
              "usd"
            )}
          </p>
          <p className="led-id mt-2 break-all">{shortHash(decision.hash)}</p>
        </div>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="border-t border-led-line pt-3">
          <dt className="text-xs uppercase tracking-wide text-led-slate">
            Authority required
          </dt>
          <dd className="mt-1 text-sm">
            {authorityLabel(decision.authorityRequired)}
          </dd>
        </div>
        <div className="border-t border-led-line pt-3">
          <dt className="text-xs uppercase tracking-wide text-led-slate">
            Authority held
          </dt>
          <dd className="mt-1 text-sm">
            {authorityLabel(decision.authorityHeld)}
          </dd>
        </div>
        <div className="border-t border-led-line pt-3">
          <dt className="text-xs uppercase tracking-wide text-led-slate">
            Risk tier
          </dt>
          <dd className="mt-1 text-sm">{decision.riskTier}</dd>
        </div>
        <div className="border-t border-led-line pt-3">
          <dt className="text-xs uppercase tracking-wide text-led-slate">
            Policy
          </dt>
          <dd className="mt-1 break-all text-sm">{decision.policy}</dd>
        </div>
      </dl>

      <div className="border-t border-led-line pt-4">
        <h4 className="text-sm font-medium">Rationale</h4>
        <p className="mt-2 text-sm leading-6 text-led-slate">
          {decision.rationale}
        </p>
      </div>

      <div className="border-t border-led-line pt-4">
        <h4 className="text-sm font-medium">Verified outcome</h4>
        <p className="mt-2 text-sm leading-6 text-led-slate">
          {verifiedOutcome(decision)}
        </p>
      </div>
    </article>
  );
}

export function DecisionChainView({
  chain,
}: {
  chain: DecisionChainRead;
}) {
  const status = chain.chain;
  return (
    <section aria-labelledby="decision-chain-heading" className="space-y-8">
      <SectionHeading
        eyebrow="Authority record"
        title="Decision chain"
        description="Each action is hash-linked to the one before it. The verdict below is computed by the backend from the stored records, not asserted by this page."
        headingId="decision-chain-heading"
      />

      <div className="led-card flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex flex-wrap items-center gap-3">
          <StatusPill tone={status.valid ? "favorable" : "unfavorable"}>
            {status.valid ? "Hash chain verified" : "Hash chain broken"}
          </StatusPill>
          <span className="text-sm text-led-slate">
            {status.length} records · storage {chain.storage}
          </span>
        </div>
        <p className="led-id break-all">
          Head {shortHash(status.headHash)}
        </p>
      </div>

      {!status.valid ? (
        <p className="border-l-2 border-led-unfavorable pl-3 text-sm leading-6">
          Broken at sequence {status.brokenAt ?? "unknown"}: {status.reason}
        </p>
      ) : null}

      {chain.decisions.length === 0 ? (
        <p className="text-sm text-led-slate">
          No authorized decisions are recorded for this company.
        </p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {chain.decisions.map((decision) => (
            <DecisionCard key={decision.recordId} decision={decision} />
          ))}
        </div>
      )}
    </section>
  );
}
