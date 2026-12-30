import { Button } from "@/components/lids/Button";
import { Container } from "@/components/lids/Container";
import { StatusPill } from "@/components/lids/StatusPill";
import type { DataSource } from "@/lib/dataProvenance";
import { formatTimestamp } from "@/lib/decisionDisplay";
import type { DecisionReadResponse } from "@/lib/types/decisions";

export function DecisionHeader({
    companyId,
    data,
    source,
    isRefetching,
    onRefresh,
}: {
    companyId: string;
    data: DecisionReadResponse;
    source: DataSource;
    isRefetching: boolean;
    onRefresh: () => void;
}) {
    return (
        <section className="bg-led-deep text-led-ivory">
            <Container className="py-16 md:py-20">
                <p className="led-eyebrow text-led-line">Decision intelligence</p>
                <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div className="min-w-0">
                        <h1 className="max-w-4xl text-4xl font-semibold leading-tight md:text-5xl">
                            What is measurable, what is refused, and what requires review.
                        </h1>
                        <p className="mt-5 max-w-3xl text-base leading-7 text-led-line md:text-lg">
                            One read model over the canonical profit bridge, provable figures,
                            valuation assumptions and scenario replay. It does not write facts,
                            replace the measured baseline, or execute an action.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Button
                            variant="onDarkOutline"
                            onClick={onRefresh}
                            disabled={isRefetching}
                            ariaLabel="Refresh decision read model"
                        >
                            {isRefetching ? "Refreshing..." : "Refresh"}
                        </Button>
                        <Button href="/analytics" variant="onDark">
                            Back to analytics
                        </Button>
                    </div>
                </div>

                <dl className="mt-8 grid gap-4 border-t border-[rgba(220,227,222,0.2)] pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <dt className="led-eyebrow text-led-line">Entity</dt>
                        <dd className="mt-1 break-all font-mono">{companyId}</dd>
                    </div>
                    <div>
                        <dt className="led-eyebrow text-led-line">Generated</dt>
                        <dd className="mt-1">{formatTimestamp(data.generatedAt)}</dd>
                    </div>
                    <div>
                        <dt className="led-eyebrow text-led-line">Currency</dt>
                        <dd className="mt-1">USD</dd>
                    </div>
                    <div>
                        <dt className="led-eyebrow text-led-line">Data state</dt>
                        <dd className="mt-2">
                            <StatusPill
                                tone={source === "live" ? "favorable" : source === "demo" ? "unverified" : "attention"}
                            >
                                {source === "demo"
                                    ? "Illustrative preview"
                                    : source === "live"
                                      ? "Live read model"
                                      : "Unavailable"}
                            </StatusPill>
                        </dd>
                    </div>
                </dl>
            </Container>
        </section>
    );
}
