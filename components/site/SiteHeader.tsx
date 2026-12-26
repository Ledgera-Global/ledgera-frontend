"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LedgeraMark } from "./LedgeraMark";
import { NavPanel } from "./NavPanel";
import { Button } from "@/components/lids/Button";
import { PRIMARY_ACTIONS, PUBLIC_NAV } from "@/lib/navigation/publicNav";

function slugify(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const LOG_IN = PRIMARY_ACTIONS.find((item) => item.href === "/login");
const REQUEST_ACCESS = PRIMARY_ACTIONS.find((item) => item.href === "/signup");

// design-system.md §5.6 and §7 — 76px public header, six categories, and a
// menu contract that holds up on a keyboard: the trigger is a button carrying
// aria-expanded, Escape closes and returns focus to that trigger, and a click
// outside dismisses the panel.
export function SiteHeader() {
  const [openLabel, setOpenLabel] = useState<string | null>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;

      if (openLabel) {
        const trigger = triggers.current[openLabel];
        setOpenLabel(null);
        trigger?.focus();
        return;
      }
      if (isMobileOpen) setIsMobileOpen(false);
    }

    function handlePointerDown(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenLabel(null);
        setIsMobileOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [openLabel, isMobileOpen]);

  const openCategory = PUBLIC_NAV.find((item) => item.label === openLabel);

  return (
    <header className="relative z-30 border-b border-led-line bg-led-ivory">
      <div className="led-container flex h-[64px] items-center justify-between gap-6 lg:h-[76px]">
        <Link
          href="/"
          className="flex min-h-[44px] items-center gap-2.5 text-[15px] font-semibold uppercase tracking-[0.14em] text-led-graphite"
        >
          <LedgeraMark size={22} className="shrink-0" />
          <span>Ledgera Global</span>
        </Link>

        <div ref={navRef} className="hidden lg:block">
          <nav aria-label="Primary">
            <ul className="flex items-center gap-1">
              {PUBLIC_NAV.map((category) => {
                const panelId = `nav-panel-${slugify(category.label)}`;
                const isOpen = openLabel === category.label;

                return (
                  <li key={category.label} className="relative">
                    <button
                      ref={(element) => {
                        triggers.current[category.label] = element;
                      }}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? panelId : undefined}
                      onClick={() => setOpenLabel(isOpen ? null : category.label)}
                      className={`inline-flex min-h-[44px] items-center rounded-[4px] px-3 text-sm font-medium transition-colors ${
                        isOpen
                          ? "text-led-forest"
                          : "text-led-graphite hover:text-led-forest"
                      }`}
                    >
                      {category.label}
                    </button>
                  </li>
                );
              })}
            </ul>

            {openCategory ? (
              <NavPanel
                id={`nav-panel-${slugify(openCategory.label)}`}
                category={openCategory}
                onNavigate={() => setOpenLabel(null)}
              />
            ) : null}
          </nav>
        </div>

        <div className="hidden items-center gap-5 lg:flex">
          {LOG_IN ? (
            <Link
              href={LOG_IN.href}
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-led-graphite hover:text-led-forest"
            >
              {LOG_IN.label}
            </Link>
          ) : null}
          {REQUEST_ACCESS ? (
            <Button href={REQUEST_ACCESS.href}>{REQUEST_ACCESS.label}</Button>
          ) : null}
        </div>

        <button
          type="button"
          aria-expanded={isMobileOpen}
          aria-controls="mobile-nav"
          onClick={() => setIsMobileOpen((open) => !open)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-led-line px-4 text-sm font-medium text-led-graphite lg:hidden"
        >
          {isMobileOpen ? "Close" : "Menu"}
        </button>
      </div>

      {isMobileOpen ? (
        <div
          id="mobile-nav"
          className="border-t border-led-line bg-led-white lg:hidden"
        >
          <div className="led-container flex max-h-[70vh] flex-col gap-6 overflow-y-auto py-6">
            {PUBLIC_NAV.map((category) => (
              <NavPanel
                key={category.label}
                category={category}
                inline
                onNavigate={() => setIsMobileOpen(false)}
              />
            ))}

            <div className="flex flex-col gap-3 border-t border-led-line pt-6">
              {LOG_IN ? (
                <Button href={LOG_IN.href} variant="secondary">
                  {LOG_IN.label}
                </Button>
              ) : null}
              {REQUEST_ACCESS ? (
                <Button href={REQUEST_ACCESS.href}>{REQUEST_ACCESS.label}</Button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
