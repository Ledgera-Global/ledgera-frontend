import type { ReactNode } from "react";

/** Five fixed semantic tones (design-system.md §2.2). */
export type StatusTone =
  | "favorable"
  | "unfavorable"
  | "attention"
  | "info"
  | "unverified";

type StatusPillProps = {
  tone: StatusTone;
  children: ReactNode;
  /** Text-only pill for use on dark surfaces. */
  onDark?: boolean;
  className?: string;
};

// design-system.md §5.5 — text plus a 6px dot. Colour never carries the
// meaning alone, so the label is always visible.
const TONE_DOT: Record<StatusTone, string> = {
  favorable: "bg-led-favorable",
  unfavorable: "bg-led-unfavorable",
  attention: "bg-led-attention",
  info: "bg-led-info",
  unverified: "bg-led-unverified",
};

const TONE_TEXT: Record<StatusTone, string> = {
  favorable: "text-led-favorable",
  unfavorable: "text-led-unfavorable",
  attention: "text-led-attention",
  info: "text-led-info",
  unverified: "text-led-unverified",
};

const TONE_TEXT_DARK: Record<StatusTone, string> = {
  favorable: "text-[#7AC9A6]",
  unfavorable: "text-[#F2A29B]",
  attention: "text-[#E5B272]",
  info: "text-[#93B6DF]",
  unverified: "text-[#A9B7B2]",
};

export function StatusPill({
  tone,
  children,
  onDark = false,
  className = "",
}: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-xs font-medium leading-none ${
        onDark ? TONE_TEXT_DARK[tone] : TONE_TEXT[tone]
      } ${className}`.trim()}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-[6px] w-[6px] shrink-0 rounded-full ${TONE_DOT[tone]}`}
      />
      {children}
    </span>
  );
}
