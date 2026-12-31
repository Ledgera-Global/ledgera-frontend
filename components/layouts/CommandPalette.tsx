"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { searchIntelligence } from "@/lib/navigation/intelligenceNav";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable;
}

export function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => searchIntelligence(query), [query]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => inputRef.current?.focus());

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (results.length === 0) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((index) => (index + 1) % results.length);
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((index) => (index - 1 + results.length) % results.length);
      }
      if (event.key === "Enter") {
        event.preventDefault();
        const destination = results[activeIndex] ?? results[0];
        onClose();
        router.push(destination.href);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, onClose, results, router]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-led-deep/70 px-4 pt-[12vh]">
      <button
        type="button"
        aria-label="Close command palette"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Navigate to an intelligence surface"
        className="relative w-full max-w-2xl overflow-hidden rounded-[8px] border border-led-line bg-led-white shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-led-line px-5">
          <svg className="h-5 w-5 shrink-0 text-led-slate" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 103.47 9.8l3.62 3.61a.75.75 0 101.06-1.06l-3.61-3.62A5.5 5.5 0 009 3.5zM5 9a4 4 0 118 0 4 4 0 01-8 0z" clipRule="evenodd" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search analytics, decisions, risk, capital…"
            aria-label="Search navigation"
            aria-controls="command-results"
            aria-activedescendant={results[activeIndex] ? `command-${results[activeIndex].href}` : undefined}
            className="min-h-[56px] min-w-0 flex-1 bg-transparent text-base text-led-graphite outline-none placeholder:text-led-slate"
          />
          <kbd className="hidden rounded-[4px] border border-led-line px-2 py-1 text-xs text-led-slate sm:block">Esc</kbd>
        </div>

        <ul id="command-results" role="listbox" aria-label="Destinations" className="max-h-[56vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-led-slate">
              No surface matches “{query.trim()}”.
            </li>
          ) : (
            results.map((result, index) => (
              <li key={result.href} role="presentation">
                <button
                  id={`command-${result.href}`}
                  role="option"
                  aria-selected={index === activeIndex}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => {
                    onClose();
                    router.push(result.href);
                  }}
                  className={`flex w-full items-center justify-between gap-4 rounded-[4px] px-4 py-3 text-left ${
                    index === activeIndex ? "bg-led-ivory" : "bg-transparent"
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-led-graphite">{result.label}</span>
                    <span className="mt-0.5 block text-xs text-led-slate">{result.group}</span>
                  </span>
                  <span className="led-id hidden shrink-0 text-led-unverified sm:block">{result.href}</span>
                </button>
              </li>
            ))
          )}
        </ul>

        <div className="flex items-center justify-between gap-4 border-t border-led-line px-5 py-3 text-xs text-led-slate">
          <span>↑↓ to move · Enter to open</span>
          <span>{results.length} surfaces</span>
        </div>
      </div>
    </div>
  );
}

export function useCommandPaletteShortcut(onOpen: () => void) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpen();
        return;
      }
      if (event.key === "/" && !isTypingTarget(event.target)) {
        event.preventDefault();
        onOpen();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onOpen]);
}
