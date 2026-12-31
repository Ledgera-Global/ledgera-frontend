"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { INSTITUTIONAL_LINKS } from "@/lib/navigation/intelligenceNav";

export { INSTITUTIONAL_LINKS } from "@/lib/navigation/intelligenceNav";
export type { IntelligenceLink as InstitutionalLink } from "@/lib/navigation/intelligenceNav";

/**
 * Compatibility surface for older callers.
 *
 * The shared AppHeader now uses the bounded grouped directory and the command
 * palette. This component retains the same export names while applying the
 * same fixed-height, scrolling container rules, so no consumer can reintroduce
 * a page-overflowing list.
 */
export default function InstitutionalNav({
  currentHref,
  linkClassName = "min-h-[44px] rounded-[4px] border border-white/15 px-4 text-sm font-medium text-led-line hover:border-white/30 hover:text-led-ivory",
}: {
  currentHref?: string;
  linkClassName?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const close = useCallback((returnFocus = false) => {
    setIsOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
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
  }, [close, isOpen]);

  const isActive =
    currentHref != null &&
    INSTITUTIONAL_LINKS.some((link) => link.href === currentHref);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className={`inline-flex items-center gap-2 ${linkClassName} ${isActive ? "border-white/40 text-led-ivory" : ""}`}
      >
        Intelligence
        <svg
          className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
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
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[min(320px,calc(100vw-32px))] overflow-hidden rounded-[8px] border border-led-line bg-led-white shadow-xl">
          <p className="border-b border-led-line px-4 py-3 text-xs font-semibold uppercase tracking-[0.08em] text-led-slate">
            Intelligence
          </p>
          <ul className="max-h-[min(480px,calc(100vh-120px))] overflow-y-auto p-2">
            {INSTITUTIONAL_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`block rounded-[4px] px-3 py-2.5 text-sm ${
                    link.href === currentHref
                      ? "bg-led-ivory font-medium text-led-forest"
                      : "text-led-graphite hover:bg-led-ivory hover:text-led-capital"
                  }`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
