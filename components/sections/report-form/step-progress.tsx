"use client";

/**
 * Wizard progress indicator.
 *
 * The previous version rendered four equal columns at every width. At 360px each cell
 * ended up ~56px of usable space, so labels like "নির্দিষ্ট তথ্য" wrapped to two or three
 * lines and the four boxes came out ragged and different heights — the single biggest
 * source of visual clutter on a phone.
 *
 * So the component renders two genuinely different things, both on the shadcn
 * `Progress` primitive for the bar itself and `Button` variants for step jumps:
 *   · below `sm` — one fixed-height summary row, the Progress bar, and a row of
 *     numbered step buttons. Nothing wraps.
 *   · `sm` and up — the labelled columns, with `min-w-0` + `truncate` so a long label
 *     shortens instead of reflowing the row, and the Progress bar underneath.
 */

import { CheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { FORM_STEPS } from "./types";
import { MutedText } from "@/components/sections/shared/section-primitives";

interface StepProgressProps {
  currentStep: number;
  /** Rejected silently by the parent if the target step is not yet reachable. */
  onStepSelect: (stepIndex: number) => void;
}

const bn = (n: number) => n.toLocaleString("bn-BD");

export function StepProgress({ currentStep, onStepSelect }: StepProgressProps) {
  const total = FORM_STEPS.length;
  const active = FORM_STEPS[currentStep];
  const percent = Math.round(((currentStep + 1) / total) * 100);

  return (
    <div className="border-b-2 border-border bg-background px-4 py-3 sm:px-6">
      {/* ── Phone: summary row + Progress + numbered step buttons ────────── */}
      <div className="sm:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 border-2 border-foreground bg-primary px-1.5 py-0.5 text-xs font-bold text-primary-foreground">
              ধাপ {bn(currentStep + 1)}/{bn(total)}
            </span>
            <span className="truncate text-sm font-bold text-foreground">
              {active.label}
            </span>
          </div>
          <span className="shrink-0 text-sm font-bold tabular-nums text-muted-foreground">
            {bn(percent)}%
          </span>
        </div>

        <Progress
          aria-label={`ধাপ ${bn(currentStep + 1)} / ${bn(total)}: ${active.label}`}
          className="mt-2.5"
          value={percent}
        />

        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {FORM_STEPS.map((step, idx) => {
            const isCompleted = idx < currentStep;
            const isCurrent = idx === currentStep;
            const reachable = idx <= currentStep + 1;

            return (
              <Button
                aria-current={isCurrent ? "step" : undefined}
                aria-label={`ধাপ ${bn(idx + 1)}: ${step.label}`}
                disabled={!reachable}
                key={step.id}
                onClick={() => onStepSelect(idx)}
                type="button"
                variant={
                  isCurrent ? "default" : isCompleted ? "secondary" : "ghost"
                }
              >
                {isCompleted ? (
                  <CheckIcon aria-hidden="true" className="size-3.5" />
                ) : (
                  bn(idx + 1)
                )}
              </Button>
            );
          })}
        </div>

        <MutedText className="mt-2">
          {active.summary}
        </MutedText>
      </div>

      {/* ── Tablet and up: labelled columns + Progress ───────────────────── */}
      <div className="hidden sm:block">
        <ol className="grid grid-cols-4 gap-2 md:gap-3">
          {FORM_STEPS.map((step, idx) => {
            const isCompleted = idx < currentStep;
            const isCurrent = idx === currentStep;
            const reachable = idx <= currentStep + 1;

            return (
              <li className="min-w-0" key={step.id}>
                <Button
                  aria-current={isCurrent ? "step" : undefined}
                  className="h-auto min-h-12 w-full min-w-0 justify-start p-2.5 text-left"
                  disabled={!reachable}
                  onClick={() => onStepSelect(idx)}
                  type="button"
                  variant={
                    isCurrent ? "default" : isCompleted ? "secondary" : "ghost"
                  }
                >
                  <span
                    className={cn(
                      "grid size-6 shrink-0 place-items-center border-2 text-xs font-bold",
                      isCurrent
                        ? "border-primary-foreground bg-primary-foreground text-primary"
                        : isCompleted
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background text-muted-foreground",
                    )}
                  >
                    {isCompleted ? (
                      <CheckIcon aria-hidden="true" className="size-3.5" />
                    ) : (
                      bn(idx + 1)
                    )}
                  </span>
                  <span className="min-w-0 truncate text-sm font-bold tracking-tight">
                    <span className="hidden md:inline">{step.label}</span>
                    <span className="md:hidden">{step.shortLabel}</span>
                  </span>
                </Button>
              </li>
            );
          })}
        </ol>

        <Progress
          aria-label={`ধাপ ${bn(currentStep + 1)} / ${bn(total)}: ${active.label}`}
          className="mt-3"
          value={percent}
        />
      </div>
    </div>
  );
}
