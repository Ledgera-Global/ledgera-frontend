import type { ReactNode } from "react";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
  /** Optional right-hand content, e.g. a link or status pill. */
  aside?: ReactNode;
  onDark?: boolean;
  /** Use the h1 step on the hero section only. */
  level?: "h1" | "h2";
  /**
   * Id placed on the heading element itself, so a section can point
   * aria-labelledby at the title without dragging the description text into
   * the computed accessible name.
   */
  headingId?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  aside,
  onDark = false,
  level = "h2",
  headingId,
}: SectionHeadingProps) {
  const titleClass = level === "h1" ? "led-h1" : "led-h2";
  const titleColor = onDark ? "text-led-ivory" : "text-led-graphite";
  const descColor = onDark ? "text-[#B9C6C1]" : "text-led-slate";
  const eyebrowColor = onDark ? "text-[#9FB0AA]" : "text-led-slate";
  const Heading = level;

  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
      <div className="min-w-0 max-w-[42rem] space-y-4">
        <p
          className={`text-[11px] font-medium uppercase tracking-[0.1em] ${eyebrowColor}`}
        >
          {eyebrow}
        </p>
        <Heading id={headingId} className={`${titleClass} ${titleColor}`}>
          {title}
        </Heading>
        {description ? (
          <p className={`max-w-[38rem] text-base leading-[1.65] sm:text-[17px] ${descColor}`}>
            {description}
          </p>
        ) : null}
      </div>
      {aside ? <div className="min-w-0 shrink-0">{aside}</div> : null}
    </div>
  );
}
