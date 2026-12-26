import type { ReactNode } from "react";

type ContainerProps = {
  children: ReactNode;
  /** 1320px editorial or 1440px dense financial (design-system.md §4). */
  variant?: "editorial" | "wide";
  className?: string;
};

export function Container({
  children,
  variant = "editorial",
  className = "",
}: ContainerProps) {
  const base = variant === "wide" ? "led-container-wide" : "led-container";
  return <div className={`${base} ${className}`.trim()}>{children}</div>;
}
