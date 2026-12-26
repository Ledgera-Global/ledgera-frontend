import Link from "next/link";
import type { NavCategory } from "@/lib/navigation/publicNav";

type NavPanelProps = {
  category: NavCategory;
  /** Closes the panel after a link is followed. */
  onNavigate?: () => void;
  /** Renders the items inline (mobile) instead of as a floating panel. */
  inline?: boolean;
  id?: string;
};

// design-system.md §5.6 — dropdown panel: 24px padding, 44px item height,
// 6px radius. Every item carries its one-line description.
export function NavPanel({
  category,
  onNavigate,
  inline = false,
  id,
}: NavPanelProps) {
  const wrapper = inline
    ? "block"
    : "hidden lg:block absolute left-0 top-full z-40 w-[min(720px,calc(100vw-2rem))] rounded-[6px] border border-led-line bg-led-white p-6 shadow-[0_18px_40px_-24px_rgba(8,28,23,0.45)]";

  return (
    <div id={id} className={wrapper}>
      <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-led-slate">
        {category.label}
      </p>
      <p className="mt-2 max-w-[34rem] text-sm leading-[1.55] text-led-slate">
        {category.summary}
      </p>

      <ul className="mt-4 grid gap-1 sm:grid-cols-2">
        {category.items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              className="flex min-h-[44px] flex-col justify-center rounded-[6px] px-3 py-2 transition-colors hover:bg-led-ivory"
            >
              <span className="text-sm font-medium text-led-graphite">
                {item.label}
              </span>
              <span className="text-xs leading-[1.45] text-led-slate">
                {item.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-4 border-t border-led-line pt-4">
        <Link
          href={category.href}
          onClick={onNavigate}
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-led-capital hover:text-led-forest"
        >
          Open {category.label}
        </Link>
      </div>
    </div>
  );
}
