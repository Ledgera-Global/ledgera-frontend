"use client";
import Link from "next/link";
import { INTELLIGENCE_GROUPS } from "@/lib/navigation/intelligenceNav";

export function IntelligenceDirectory({
  currentHref,
  onNavigate,
}: {
  currentHref?: string;
  onNavigate: () => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-label="Close intelligence directory"
        onClick={onNavigate}
        className="fixed inset-0 top-16 z-[55] cursor-default bg-led-deep/30"
      />
      <div
        role="dialog"
        aria-label="Intelligence directory"
        className="fixed left-1/2 top-[72px] z-[60] flex max-h-[calc(100dvh-88px)] w-[min(960px,calc(100vw-32px))] -translate-x-1/2 flex-col rounded-[8px] border border-led-line bg-led-white shadow-xl"
      >
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-led-line px-6 py-4">
          <div>
            <p className="text-sm font-semibold text-led-graphite">Intelligence directory</p>
            <p className="mt-0.5 text-xs text-led-slate">
              Every analytical surface, grouped by the decision it supports.
            </p>
          </div>
          <span className="led-id hidden text-led-unverified sm:block">
            {INTELLIGENCE_GROUPS.reduce((total, group) => total + group.links.length, 0)} surfaces
          </span>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-x-8 gap-y-6 overflow-y-auto overscroll-contain p-6 sm:grid-cols-2 lg:grid-cols-3">
          {INTELLIGENCE_GROUPS.map((group) => (
            <section key={group.id} aria-label={group.label}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-led-forest">
                {group.label}
              </h3>
              <p className="mt-1 text-xs leading-5 text-led-slate">{group.description}</p>
              <ul className="mt-3 space-y-0.5">
                {group.links.map((link) => {
                  const active = link.href === currentHref;
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={`block rounded-[4px] px-2 py-2 text-sm leading-5 transition-colors ${
                          active
                            ? "bg-led-ivory font-medium text-led-forest"
                            : "text-led-graphite hover:bg-led-ivory hover:text-led-capital"
                        }`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        <div className="shrink-0 border-t border-led-line px-6 py-3 text-xs text-led-slate">
          Press <kbd className="rounded-[4px] border border-led-line px-1.5 py-0.5 font-mono">Ctrl K</kbd> to search every surface.
        </div>
      </div>
    </>
  );
}
