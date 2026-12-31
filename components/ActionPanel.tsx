"use client";

type ActionPanelProps = {
  lead?: {
    score: number;
    zoomLink?: string;
  };
};

export default function ActionPanel({ lead }: ActionPanelProps) {
  const score = lead?.score ?? 82;
  const zoomLink = lead?.zoomLink ?? "#";

  return (
    <section>
      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.09em] text-led-slate">Sales Control</p>
        <h2 className="mt-2 text-2xl font-semibold text-led-graphite">Live Call Assist</h2>
      </div>

      <div className="space-y-4 rounded-[6px] border border-led-line bg-led-white p-6">
        <a
          href={zoomLink}
          className="block rounded-[4px] bg-led-capital px-4 py-3 text-center font-semibold text-led-white transition hover:bg-led-forest"
        >
          Join Zoom
        </a>

        <div className="rounded-[6px] border border-led-line bg-led-ivory p-4">
          <h3 className="text-sm font-semibold uppercase tracking-[0.09em] text-led-slate">
            Suggested Move
          </h3>
          <p className="mt-3 text-sm leading-6 text-led-graphite">
            Ask about AR delays and unpaid invoices.
          </p>
        </div>

        <div className="rounded-[6px] border border-led-line bg-led-ivory p-4">
          <h3 className="text-sm font-semibold uppercase tracking-[0.09em] text-led-slate">
            Close Probability
          </h3>
          <p className="mt-3 text-3xl font-semibold tabular-nums text-led-graphite">{score}%</p>
        </div>

        <div className="rounded-[6px] border border-led-line bg-led-ivory p-4">
          <h3 className="text-sm font-semibold uppercase tracking-[0.09em] text-led-slate">
            Objection Response
          </h3>
          <p className="mt-3 text-sm leading-6 text-led-graphite">
            We can quantify the leak first, then show the owner the ROI of fixing it.
          </p>
        </div>
      </div>
    </section>
  );
}
