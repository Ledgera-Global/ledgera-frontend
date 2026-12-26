"use client";
import { useState } from "react";
import { Button } from "@/components/lids/Button";
import { Container } from "@/components/lids/Container";
import { MetricCard } from "@/components/lids/MetricCard";
import { OVERVIEW_VIEWS, STANDING_NOTE } from "@/lib/home/homeContent";

// design-system.md §6.1 item 2 — the product is the subject. The executive
// overview is a real control: each view is a button with aria-pressed, so the
// state is readable to a screen reader and reachable by keyboard.
export function Hero() {
  const [activeId, setActiveId] = useState(OVERVIEW_VIEWS[0].id);
  const active = OVERVIEW_VIEWS.find((view) => view.id === activeId) ?? OVERVIEW_VIEWS[0];

  return (
    <section className="bg-led-deep text-led-ivory" aria-labelledby="hero-heading">
      <Container className="led-section">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16">
          <div className="min-w-0">
            <p className="led-eyebrow text-[#9FB0AA]">
              Institutional financial intelligence
            </p>

            <h1 id="hero-heading" className="led-h1 mt-6 max-w-[36rem] text-led-ivory">
              The financial operating system for the service economy.
            </h1>

            <p className="mt-6 max-w-[38rem] text-base leading-[1.7] text-[#B9C6C1] sm:text-lg">
              Ledgera connects the financial, operational, and commercial systems
              an owner already runs on into one reconciled record of cash, margin,
              and enterprise value, with the evidence behind every figure.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button href="/signup" variant="onDark">
                Request access
              </Button>
              <Button href="/analytics/command-center" variant="onDarkOutline">
                Open the command center
              </Button>
            </div>

            <p className="mt-8 max-w-[38rem] text-xs leading-[1.6] text-[#8FA09A]">
              Built for operators, private equity, family offices, and strategic
              acquirers across home services and industrial services.
            </p>
          </div>

          <div className="min-w-0 rounded-[8px] border border-[rgba(220,227,222,0.16)] bg-[rgba(8,28,23,0.55)] p-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[#9FB0AA]">
              Executive overview
            </p>

            <div
              role="group"
              aria-label="Overview subject"
              className="mt-4 flex flex-wrap gap-2"
            >
              {OVERVIEW_VIEWS.map((view) => {
                const isActive = view.id === activeId;
                return (
                  <button
                    key={view.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveId(view.id)}
                    className={`inline-flex min-h-[44px] items-center rounded-[4px] border px-4 text-sm font-medium transition-colors ${
                      isActive
                        ? "border-led-ivory bg-led-ivory text-led-deep"
                        : "border-[rgba(220,227,222,0.24)] text-led-ivory hover:border-led-ivory"
                    }`}
                  >
                    {view.label}
                  </button>
                );
              })}
            </div>

            <p className="mt-5 text-sm leading-[1.6] text-[#D6DFDA]">
              {active.statement}
            </p>

            <div className="mt-5 flex flex-col gap-3">
              {active.metrics.map((metric) => (
                <MetricCard
                  key={metric.eyebrow}
                  eyebrow={metric.eyebrow}
                  value={metric.value}
                  delta={metric.delta}
                  footnote={metric.footnote}
                  onDark
                />
              ))}
            </div>

            <p className="led-figure-note mt-5 text-[#8FA09A]">{STANDING_NOTE}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
