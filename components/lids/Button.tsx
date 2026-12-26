import Link from "next/link";
import type { ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "onDark" | "onDarkOutline";

type ButtonProps = {
  children: ReactNode;
  /** When present the control renders as a link to this route. */
  href?: string;
  variant?: ButtonVariant;
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  ariaLabel?: string;
};

// design-system.md §5.1 — 44px minimum height, 4px radius, visible focus ring.
const BASE =
  "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[4px] px-5 text-sm font-medium leading-none transition-colors disabled:cursor-not-allowed disabled:opacity-55";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-led-capital text-led-ivory hover:bg-led-forest",
  secondary:
    "border border-led-line bg-transparent text-led-graphite hover:border-led-forest hover:text-led-forest",
  onDark: "bg-led-ivory text-led-deep hover:bg-white",
  onDarkOutline:
    "border border-[rgba(220,227,222,0.28)] bg-transparent text-led-ivory hover:border-led-ivory hover:bg-[rgba(247,248,245,0.08)]",
};

export function Button({
  children,
  href,
  variant = "primary",
  className = "",
  type = "button",
  onClick,
  disabled = false,
  ariaLabel,
}: ButtonProps) {
  const classes = `${BASE} ${VARIANTS[variant]} ${className}`.trim();

  if (href) {
    return (
      <Link href={href} className={classes} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={classes}
    >
      {children}
    </button>
  );
}
