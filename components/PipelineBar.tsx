"use client";

const stages = ["Booked", "Qualified", "Demo", "Proposal", "Closed"] as const;

export default function PipelineBar() {
  return (
    <nav aria-label="Pipeline stages" className="flex flex-wrap items-center justify-between gap-3">
      {stages.map((stage, index) => (
        <div key={stage} className="flex items-center gap-3">
          <div className="rounded-[4px] border border-led-line bg-led-white px-3 py-1 text-sm font-semibold text-led-graphite">
            {stage}
          </div>
          {index < stages.length - 1 ? <span className="text-led-unverified">→</span> : null}
        </div>
      ))}
    </nav>
  );
}
