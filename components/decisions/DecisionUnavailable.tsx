import Link from "next/link";
import { Container } from "@/components/lids/Container";
import { StatusPill } from "@/components/lids/StatusPill";
import type { DataSource } from "@/lib/dataProvenance";

export function UnavailableBody({
  signedIn,
  preview,
  onRetry,
}: {
  signedIn: boolean;
  preview: boolean;
  onRetry: () => void;
}) {
  return (
    <Container className="py-12 md:py-16">
      <section className="border border-led-attention bg-led-white p-6">
        <StatusPill tone="attention">Decision model unavailable</StatusPill>
        <h2 className="mt-4 text-2xl font-semibold">
          No decision figures are being shown
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-led-slate">
          {signedIn
            ? "The live read failed for your company, or your session no longer authorises it. An outage is not presented as a preview, and missing data is never replaced with a fixture."
            : preview
              ? "The server did not return the deliberately labelled public preview. No measured-looking substitute is shown in its place."
              : "Sign in to read the model for your own company. The public preview is shown only when the server deliberately serves it as a preview."}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-11 items-center rounded-[4px] border border-led-forest px-5 text-sm font-medium text-led-forest hover:border-led-capital hover:text-led-capital"
          >
            Try again
          </button>
          {!signedIn && (
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center rounded-[4px] bg-led-capital px-5 text-sm font-medium text-led-ivory hover:bg-led-forest"
            >
              Sign in
            </Link>
          )}
        </div>
      </section>
    </Container>
  );
}

export function DataSourceStatement({ source }: { source: DataSource }) {
  if (source === "unavailable") return null;
  return (
    <div className="border-b border-led-line bg-led-white">
      <Container className="py-4">
        <p className="max-w-4xl text-sm leading-6 text-led-slate">
          {source === "live"
            ? "Live read model. Every figure on this page comes from the backend's canonical computations for this company."
            : "Illustrative preview. The figures and relationships are invented to demonstrate the workspace. They are not measured customer data, and signing in reads your own company's model instead."}
        </p>
      </Container>
    </div>
  );
}

export function OperationError({
  message,
  onDismiss,
}: {
  message: string;
  onDismiss: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-start justify-between gap-4 border border-led-unfavorable bg-led-white p-5"
    >
      <p className="max-w-3xl text-sm leading-6">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="min-h-11 px-2 text-sm font-medium text-led-forest underline"
      >
        Dismiss
      </button>
    </div>
  );
}
