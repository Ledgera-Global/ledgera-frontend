import type { ReactNode } from "react";
import { Button } from "./Button";
import { StatusPill, type StatusTone } from "./StatusPill";

type DecisionAction = {
  label: string;
  href?: string;
  variant?: "primary" | "secondary" | "onDark" | "onDarkOutline";
};

type DecisionPanelProps = {
  /** 1. What is true — the verified figure or state. */
  condition: string;
  /** 2. How confident — evidence grade and freshness. */
  confidence: { tone: StatusTone; label: string };
  /** 3. What it means — interpretation in plain operator language. */
  meaning: string;
  /** 4. What changed — the movement that produced the condition. */
  change: string;
  /** 5. What to do — the recommended action. */
  action: string;
  /** 6. Why — the economic reasoning behind the action. */
  rationale: string;
  /** 7. What it is worth — quantified impact with its window. */
  worth: string;
  /** 8. What would prove it — the measurement that closes the loop. */
  proof: string;
  /** Primary and secondary actions. At least one is required. */
  actions: DecisionAction[];
  onDark?: boolean;
};

type PanelRowProps = {
  step: string;
  label: string;
  children: ReactNode;
  onDark: boolean;
};

function PanelRow({ step, label, children, onDark }: PanelRowProps) {
  return (
    <div
      className={`grid gap-x-4 gap-y-1 border-t py-4 sm:grid-cols-[28px_132px_1fr] ${
        onDark ? "border-[rgba(220,227,222,0.14)]" : "border-led-line"
      }`}
    >
      <span
        className={`led-tnum text-[11px] leading-[1.6] ${
          onDark ? "text-[#7E918B]" : "text-led-slate"
        }`}
      >
        {step}
      </span>
      <span
        className={`text-[11px] font-medium uppercase tracking-[0.08em] leading-[1.6] ${
          onDark ? "text-[#9FB0AA]" : "text-led-slate"
        }`}
      >
        {label}
      </span>
      <span
        className={`min-w-0 text-sm leading-[1.6] ${
          onDark ? "text-led-ivory" : "text-led-graphite"
        }`}
      >
        {children}
      </span>
    </div>
  );
}

// design-system.md §5.4 — the canonical eight-part decision record. Order is
// fixed and every part is mandated; a panel may not ship with a part omitted.
export function DecisionPanel({
  condition,
  confidence,
  meaning,
  change,
  action,
  rationale,
  worth,
  proof,
  actions,
  onDark = false,
}: DecisionPanelProps) {
  const surface = onDark
    ? "border-[rgba(220,227,222,0.18)] bg-[rgba(8,28,23,0.6)]"
    : "border-led-line bg-led-white";
  const actionLabel = onDark ? "text-[#9FB0AA]" : "text-led-slate";

  return (
    <div className={`rounded-[6px] border p-6 ${surface}`}>
      <p
        className={`text-[11px] font-medium uppercase tracking-[0.1em] ${actionLabel}`}
      >
        Decision record
      </p>

      <div className="mt-4">
        <PanelRow step="01" label="What is true" onDark={onDark}>
          <span className={`led-figure text-base ${onDark ? "text-led-ivory" : "text-led-graphite"}`}>
            {condition}
          </span>
        </PanelRow>

        <PanelRow step="02" label="Confidence" onDark={onDark}>
          <StatusPill tone={confidence.tone} onDark={onDark}>
            {confidence.label}
          </StatusPill>
        </PanelRow>

        <PanelRow step="03" label="What it means" onDark={onDark}>
          {meaning}
        </PanelRow>

        <PanelRow step="04" label="What changed" onDark={onDark}>
          {change}
        </PanelRow>

        <PanelRow step="05" label="What to do" onDark={onDark}>
          {action}
        </PanelRow>

        <PanelRow step="06" label="Why" onDark={onDark}>
          {rationale}
        </PanelRow>

        <PanelRow step="07" label="What it is worth" onDark={onDark}>
          {worth}
        </PanelRow>

        <PanelRow step="08" label="What would prove it" onDark={onDark}>
          {proof}
        </PanelRow>
      </div>

      <div className="mt-2 flex flex-wrap gap-3 pt-4">
        {actions.map((item) => (
          <Button
            key={item.label}
            href={item.href}
            variant={item.variant ?? (onDark ? "onDark" : "primary")}
          >
            {item.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
