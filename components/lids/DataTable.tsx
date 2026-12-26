import type { ReactNode } from "react";

export type DataColumn = {
  key: string;
  label: string;
  /** Right-aligned tabular numerals (design-system.md §3). */
  numeric?: boolean;
};

type DataTableProps = {
  columns: DataColumn[];
  rows: Array<Record<string, ReactNode>>;
  caption: string;
  onDark?: boolean;
  /** Floor width so the table scrolls inside its own container, never the page. */
  minWidthClass?: string;
};

// design-system.md §5.3 — header 12px uppercase slate, 1px structural row
// borders, numeric columns right-aligned tabular, 48-56px rows. Horizontal
// scrolling is permitted inside the container and comes with an affordance.
export function DataTable({
  columns,
  rows,
  caption,
  onDark = false,
  minWidthClass = "min-w-[720px]",
}: DataTableProps) {
  const headerColor = onDark ? "text-[#9FB0AA]" : "text-led-slate";
  const lineColor = onDark ? "border-[rgba(220,227,222,0.14)]" : "border-led-line";
  const cellColor = onDark ? "text-led-ivory" : "text-led-graphite";

  return (
    <div className="min-w-0">
      <p className={`mb-2 text-[11px] uppercase tracking-[0.08em] md:hidden ${headerColor}`}>
        Scroll horizontally to see all columns
      </p>

      <div
        className={`w-full max-w-full overflow-x-auto rounded-[6px] border ${lineColor}`}
        tabIndex={0}
        role="region"
        aria-label={`${caption} (scrollable table)`}
      >
        <table className={`w-full border-collapse text-left ${minWidthClass}`}>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className={`border-b ${lineColor}`}>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`px-4 py-3 text-[11px] font-medium uppercase tracking-[0.08em] ${
                    column.numeric ? "text-right" : "text-left"
                  } ${headerColor}`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className={`border-b last:border-b-0 ${lineColor}`}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`px-4 py-4 align-top text-sm leading-[1.5] ${cellColor} ${
                      column.numeric ? "led-tnum text-right" : "text-left"
                    }`}
                  >
                    {row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
