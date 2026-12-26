import type { SVGProps } from "react";

// The Ledgera Global mark: an "L" built from two bars whose corner is mitred
// along a diagonal, leaving a hairline seam between the upright and the foot.
// Rebuilt as vector so it stays sharp at any size and inherits the ink colour.
const UPRIGHT_PATH = "M0 0 H16 V30.5 L0 46.5 Z";
const FOOT_PATH = "M16 32 H48 V48 H0.5 L16 32.5 Z";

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
