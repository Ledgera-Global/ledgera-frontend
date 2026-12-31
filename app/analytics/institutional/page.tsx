"use client";
import AppHeader from "@/components/layouts/AppHeader";
import Link from "next/link";
import { DataSourceStatement } from "@/components/decisions/DecisionUnavailable";
import { DecisionChainView } from "@/components/institutional/DecisionChainView";
import { NumberComposition } from "@/components/institutional/NumberComposition";
import { EvidenceLegend } from "@/components/institutional/ProvenanceBadge";
import { Container } from "@/components/lids/Container";
import { SectionHeading } from "@/components/lids/SectionHeading";
import { StatusPill } from "@/components/lids/StatusPill";
import { useAuth } from "@/lib/auth-context";
import { ONTOLOGY_DEMO } from "@/lib/data/institutionalDemo";

import {
  institutionalTargetKey,
  useInstitutionalReads,
  type InstitutionalMode,
} from '@/lib/institutional/useInstitutionalReads';

const PREVIEW_COMPANY_ID = ONTOLOGY_DEMO.companyId;

function LoadingState() {
  return (
    <Container className='py-16'>
      <div role='status' className='led-card p-6 text-sm text-led-slate'>
        Reading facts, relationships, derived claims and the authorization
        record.
      </div>
    </Container>
  );
}

function UnavailableState({
  signedIn,
  onRetry,
}: {
  signedIn: boolean;
  onRetry: () => void;
}) {
  return (
    <Container className='py-16'>
      <section className='border border-led-attention bg-led-white p-6'>
        <StatusPill tone='attention'>
          Institutional read unavailable
        </StatusPill>
        <h2 className='mt-4 text-2xl font-semibold'>
          No evidence is being shown
        </h2>
        <p className='mt-3 max-w-3xl text-sm leading-6 text-led-slate'>
          {signedIn
            ? 'The live read failed for your company, or your session no longer authorises it. An outage is not presented as a preview, and missing evidence is never replaced with a fixture.'
            : 'The server did not return the deliberately labelled public preview. No measured-looking substitute is shown in its place.'}
        </p>
        <div className='mt-5 flex flex-wrap gap-3'>
          <button
            type='button'
            onClick={onRetry}
            className='inline-flex min-h-11 items-center rounded-[4px] border border-led-forest px-5 text-sm font-medium text-led-forest hover:border-led-capital hover:text-led-capital'
          >
            Try again
          </button>
          {!signedIn ? (
            <Link
              href='/login'
              className='inline-flex min-h-11 items-center rounded-[4px] bg-led-capital px-5 text-sm font-medium text-led-ivory hover:bg-led-forest'
            >
              Sign in
            </Link>
          ) : null}
        </div>
      </section>
    </Container>
  );
}

export default function InstitutionalEvidencePage() {
  const { user, loading: authLoading } = useAuth();
  const mode: InstitutionalMode = user ? 'live' : 'preview';
  const companyId = authLoading ? null : user?.companyId ?? PREVIEW_COMPANY_ID;
  const target = companyId
    ? institutionalTargetKey(companyId, mode)
    : null;
  const reads = useInstitutionalReads(companyId, mode);
  const isInitialLoad =
    authLoading ||
    (target !== null && reads.settledTarget !== target);
  const ready = reads.ontology !== null && reads.decisions !== null;

  return (
    <div className='min-h-screen bg-led-ivory text-led-graphite'>
      <AppHeader currentHref='/analytics/institutional' />

      <div className='pt-16'>
        <section className='bg-led-deep text-led-ivory'>
          <Container className='py-16 md:py-20'>
            <p className='led-eyebrow text-led-line'>
              Institutional evidence
            </p>
            <h1 className='mt-4 max-w-4xl text-4xl font-semibold leading-tight md:text-5xl'>
              From a headline figure to the evidence behind it.
            </h1>
            <p className='mt-5 max-w-3xl text-base leading-7 text-led-line'>
              Facts, relationships, derived claims, reconstruction checks and
              the authorization record for this company. A figure that cannot
              be recomputed is shown as a defect rather than quietly retained.
            </p>
            {ready ? (
              <div className='mt-6'>
                <StatusPill
                  tone={reads.source === 'live' ? 'favorable' : 'attention'}
                  onDark
                >
                  {reads.source === 'live'
                    ? 'Live company evidence'
                    : 'Illustrative preview, not customer evidence'}
                </StatusPill>
              </div>
            ) : null}
          </Container>
        </section>

        {ready ? <DataSourceStatement source={reads.source} /> : null}

        <main>
          {isInitialLoad ? (
            <LoadingState />
          ) : !ready ? (
            <UnavailableState
              signedIn={user !== null}
              onRetry={() => void reads.refresh()}
            />
          ) : (
            <Container className='space-y-20 py-12 md:py-16'>
              <NumberComposition ontology={reads.ontology!} />
              <DecisionChainView chain={reads.decisions!} />

              <section className='space-y-6'>
                <SectionHeading
                  eyebrow='Reading the evidence'
                  title='What each provenance state means'
                  description='Colour is never the only signal. Every state is written on the fact itself, and an unknown state publishes no amount.'
                />
                <EvidenceLegend />
              </section>
            </Container>
          )}
        </main>

        <footer className='border-t border-led-line'>
          <Container className='flex flex-col gap-4 py-8 text-sm text-led-slate sm:flex-row sm:items-center sm:justify-between'>
            <p>
              Read models only. Rendering this page does not create
              relationships or append decisions.
            </p>
            <Link
              href='/analytics/decisions'
              className='font-medium text-led-forest hover:text-led-capital'
            >
              Back to decision intelligence
            </Link>
          </Container>
        </footer>
      </div>
    </div>
  );
}
