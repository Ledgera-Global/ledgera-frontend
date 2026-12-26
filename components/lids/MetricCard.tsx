import type { ReactNode } from "react";
import { StatusPill, type StatusTone } from "./StatusPill";

type MetricCardProps = {
  /** Short uppercase label naming the figure. */
  eyebrow: string;
  /** The figure itself, already formatted with unit. */
  value: string;
  /** Delta line: number plus its text label, never colour alone. */
  delta?: { tone: StatusTone; label: string };
  footnote?: string;
  /** Render on a dark surface instead of ivory. */
  onDark?: boolean;
  children?: ReactNode;
};

// design-system.md §5.2 — eyebrow, tabular value, semantic delta, footnote.
// The value wraps rather than truncating: a financial figure is never clipped.
export function MetricCard({
  eyebrow,
  value,
  delta,
  footnote,
  onDark = false,
  children,
}: MetricCardProps) {
  const surface = onDark
    ? "bg-[rgba(8,28,23,0.55)] border-[rgba(220,227,222,0.16)]"
    : "bg-led-white border-led-line";
  const eyebrowColor = onDark ? "text-[#9FB0AA]" : "text-led-slate";
  const valueColor = onDark ? "text-led-ivory" : "text-led-graphite";
  const noteColor = onDark ? "text-[#9FB0AA]" : "text-led-slate";

  return (
    <div
      className={`flex min-w-0 flex-col gap-3 rounded-[6px] border p-5 ${surface}`}
    >
      <p className={`text-[11px] font-medium uppercase tracking-[0.08em] ${eyebrowColor}`}>
        {eyebrow}
      </p>

      <p
        className={`led-figure min-w-0 break-words text-[28px] leading-[1.1] sm:text-[32px] ${valueColor}`}
      >
        {value}
      </p>

      {delta ? (
        <StatusPill tone={delta.tone} onDark={onDark}>
          {delta.label}
        </StatusPill>
      ) : null}

      {children}

      {footnote ? (
        <p className={`mt-auto text-xs leading-[1.5] ${noteColor}`}>{footnote}</p>
      ) : null}
    </div>
  );
}
