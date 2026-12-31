"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CommandPalette, useCommandPaletteShortcut } from "./CommandPalette";
import { IntelligenceDirectory } from "./IntelligenceDirectory";
import { LedgeraMark } from "@/components/site/LedgeraMark";
import { INTELLIGENCE_GROUPS } from "@/lib/navigation/intelligenceNav";

/**
 * Authenticated application header.
 *
 * The navigation has one taxonomy and three surfaces:
 *  - desktop: a small set of primary tabs plus a bounded Intelligence directory
 *  - mobile: a full-height drawer with the same grouped directory
 *  - command palette: Ctrl/Cmd-K or "/" from anywhere, search-first
 *
 * The Intelligence directory is width- and height-bounded, so it can never
 * extend past the viewport regardless of how many surfaces are registered.
 */

export interface HeaderTab {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}

export const HEADER_TABS: HeaderTab[] = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Integrations", href: "/integrations" },
  {
    label: "Intelligence",
    href: "/analytics",
    children: INTELLIGENCE_GROUPS.flatMap((group) =>
      group.links.map(({ label, href }) => ({ label, href }))
    ),
  },
];

function useLockBodyScroll(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [locked]);
}

function isIntelligenceActive(currentHref?: string): boolean {
  if (!currentHref) return false;
  return INTELLIGENCE_GROUPS.some((group) =>
    group.links.some((link) => link.href === currentHref)
  );
}

export function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex min-h-[44px] items-center gap-2.5">
      <LedgeraMark size={28} className="shrink-0 text-led-ivory" />
      <span className="text-base font-semibold tracking-tight text-led-ivory">
        Ledgera Global
      </span>
    </Link>
  );
}

const NAV_LINK_BASE =
  "inline-flex min-h-[44px] items-center gap-1.5 rounded-[4px] px-3 text-sm font-medium transition-colors";
const NAV_LINK_IDLE = "text-led-line hover:bg-white/5 hover:text-led-ivory";
const NAV_LINK_ACTIVE = "bg-white/10 text-led-ivory";

function DesktopNav({
  currentHref,
  onOpenSearch,
}: {
  currentHref?: string;
  onOpenSearch: () => void;
}) {
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const intelligenceActive = isIntelligenceActive(currentHref);

  useLockBodyScroll(directoryOpen);

  const closeDirectory = useCallback((returnFocus = false) => {
    setDirectoryOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!directoryOpen) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setDirectoryOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDirectory(true);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [closeDirectory, directoryOpen]);

  return (
    <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
      {HEADER_TABS.filter((tab) => !tab.children).map((tab) => {
        const active = tab.href === currentHref;
        return (
          <Link
            key={tab.label}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={`${NAV_LINK_BASE} ${active ? NAV_LINK_ACTIVE : NAV_LINK_IDLE}`}
          >
            {tab.label}
          </Link>
        );
      })}

      <div ref={rootRef} className="relative">
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="true"
          aria-expanded={directoryOpen}
          onClick={() => setDirectoryOpen((open) => !open)}
          className={`${NAV_LINK_BASE} ${
            intelligenceActive || directoryOpen ? NAV_LINK_ACTIVE : NAV_LINK_IDLE
          }`}
        >
          Intelligence
          <Chevron open={directoryOpen} />
        </button>
        {directoryOpen && (
          <IntelligenceDirectory
            currentHref={currentHref}
            onNavigate={() => setDirectoryOpen(false)}
          />
        )}
      </div>

      <button
        type="button"
        onClick={onOpenSearch}
        className="ml-2 inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-white/15 px-3 text-sm text-led-line transition-colors hover:border-white/30 hover:text-led-ivory"
        aria-label="Search all intelligence surfaces"
      >
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 103.47 9.8l3.62 3.61a.75.75 0 101.06-1.06l-3.61-3.62A5.5 5.5 0 009 3.5zM5 9a4 4 0 118 0 4 4 0 01-8 0z" clipRule="evenodd" />
        </svg>
        <span>Search</span>
        <kbd className="rounded-[4px] border border-white/15 px-1.5 py-0.5 font-mono text-[11px]">Ctrl K</kbd>
      </button>
    </nav>
  );
}

function MobileDrawer({
  currentHref,
  open,
  onClose,
  onOpenSearch,
}: {
  currentHref?: string;
  open: boolean;
  onClose: () => void;
  onOpenSearch: () => void;
}) {
  const [expanded, setExpanded] = useState<string[]>([
    ...INTELLIGENCE_GROUPS.filter((group) =>
      group.links.some((link) => link.href === currentHref)
    ).map((group) => group.id),
  ]);

  useLockBodyScroll(open);

  if (!open) return null;

  const toggleGroup = (id: string) => {
    setExpanded((current) =>
      current.includes(id)
        ? current.filter((entry) => entry !== id)
        : [...current, id]
    );
  };

  return (
    <div className="fixed inset-0 z-[60] lg:hidden">
      <button
        type="button"
        aria-label="Close navigation"
        className="absolute inset-0 bg-led-deep/70"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Application navigation"
        className="absolute right-0 top-0 flex h-full w-[88%] max-w-sm flex-col border-l border-white/10 bg-led-deep"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] text-led-line hover:bg-white/5 hover:text-led-ivory"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </div>

        <div className="border-b border-white/10 p-4">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex min-h-[48px] w-full items-center gap-3 rounded-[4px] border border-white/15 px-4 text-left text-sm text-led-line hover:border-white/30 hover:text-led-ivory"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 103.47 9.8l3.62 3.61a.75.75 0 101.06-1.06l-3.61-3.62A5.5 5.5 0 009 3.5zM5 9a4 4 0 118 0 4 4 0 01-8 0z" clipRule="evenodd" />
            </svg>
            Search all surfaces
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile primary">
          {HEADER_TABS.filter((tab) => !tab.children).map((tab) => {
            const active = tab.href === currentHref;
            return (
              <Link
                key={tab.label}
                href={tab.href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={`mb-1 flex min-h-[48px] items-center rounded-[4px] px-4 text-base font-medium ${
                  active
                    ? "bg-white/10 text-led-ivory"
                    : "text-led-line hover:bg-white/5 hover:text-led-ivory"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}

          <p className="px-4 pb-2 pt-5 text-xs font-semibold uppercase tracking-[0.09em] text-led-unverified">
            Intelligence
          </p>
          {INTELLIGENCE_GROUPS.map((group) => {
            const groupOpen = expanded.includes(group.id);
            const groupActive = group.links.some((link) => link.href === currentHref);
            return (
              <div key={group.id} className="mb-1">
                <button
                  type="button"
                  aria-expanded={groupOpen}
                  onClick={() => toggleGroup(group.id)}
                  className={`flex min-h-[48px] w-full items-center justify-between rounded-[4px] px-4 text-left text-sm font-medium ${
                    groupActive
                      ? "bg-white/10 text-led-ivory"
                      : "text-led-line hover:bg-white/5 hover:text-led-ivory"
                  }`}
                >
                  {group.label}
                  <Chevron open={groupOpen} />
                </button>
                {groupOpen && (
                  <ul className="mb-2 ml-4 border-l border-white/10 pl-2">
                    {group.links.map((link) => {
                      const active = link.href === currentHref;
                      return (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            onClick={onClose}
                            aria-current={active ? "page" : undefined}
                            className={`flex min-h-[44px] items-center rounded-[4px] px-3 text-sm ${
                              active
                                ? "font-medium text-led-ivory"
                                : "text-led-unverified hover:bg-white/5 hover:text-led-ivory"
                            }`}
                          >
                            {link.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default function AppHeader({
  currentHref,
  transparent = false,
}: {
  /** The href of the current page, used to highlight the active surface. */
  currentHref?: string;
  /** When true the header has no background until the page scrolls. */
  transparent?: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    if (!transparent) return;
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [transparent]);

  const openPalette = useCallback(() => {
    setMobileOpen(false);
    setPaletteOpen(true);
  }, []);

  useCommandPaletteShortcut(openPalette);

  const solid = !transparent || scrolled;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors ${
          solid
            ? "border-white/10 bg-led-deep"
            : "border-transparent bg-led-deep/80"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 lg:px-8">
          <Logo />
          <DesktopNav currentHref={currentHref} onOpenSearch={openPalette} />
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] text-led-line hover:bg-white/5 hover:text-led-ivory lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
          >
            <svg className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M2 4.75A.75.75 0 012.75 4h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 4.75zM2 10a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75A.75.75 0 012 10zm0 5.25a.75.75 0 01.75-.75h14.5a.75.75 0 010 1.5H2.75a.75.75 0 01-.75-.75z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </header>

      <MobileDrawer
        currentHref={currentHref}
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        onOpenSearch={openPalette}
      />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
