import type { SVGProps } from "react";

/**
 * The Ledgera Global mark.
 *
 * An "L" built from two bars whose corner is mitred along a 45 degree diagonal,
 * leaving a deliberate channel between the upright and the foot. The mark is
 * drawn once as vector so it stays sharp at any size, and it inherits the ink
 * colour through `currentColor` rather than carrying a fill of its own.
 *
 * The channel width is a fixed part of the design, not a hairline: at the
 * 22-28px the mark is actually rendered at, anything thinner than about four
 * design units disappears into antialiasing and the cut cannot be seen at all.
 * The geometry below keeps the seam just over four units wide and makes the
 * mark close to square, so it no longer reads as a low, wide bar.
 */
const UPRIGHT_PATH = "M8 6 H22 V25 L8 39 Z";
const FOOT_PATH = "M22 31 H44 V45 H8 L22 31 Z";

type LedgeraMarkProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Rendered pixel size of the square mark. */
  size?: number;
};

export function LedgeraMark({ size = 22, ...rest }: LedgeraMarkProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      <path d={UPRIGHT_PATH} fill="currentColor" />
      <path d={FOOT_PATH} fill="currentColor" />
    </svg>
  );
}
