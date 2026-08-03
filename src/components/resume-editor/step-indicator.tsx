"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { EDITOR_STEPS } from "./steps-config";
import { useResumeEditorStore } from "@/store/resume-editor-store";

export function StepIndicator() {
  const currentStep = useResumeEditorStore((s) => s.currentStep);
  const furthestStepReached = useResumeEditorStore((s) => s.furthestStepReached);
  const goToStep = useResumeEditorStore((s) => s.goToStep);

  return (
    <>
      {/* Desktop: vertical numbered list */}
      <nav className="hidden w-56 shrink-0 lg:block">
        <ol className="space-y-1">
          {EDITOR_STEPS.map((step, index) => {
            const isComplete = index < furthestStepReached;
            const isCurrent = index === currentStep;
            const isReachable = index <= furthestStepReached;

            return (
              <li key={step.key}>
                <button
                  type="button"
                  disabled={!isReachable}
                  onClick={() => goToStep(index)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors focus-ring",
                    isCurrent
                      ? "bg-accent-soft text-ink"
                      : isReachable
                      ? "text-muted hover:bg-surface hover:text-ink"
                      : "text-muted/40 cursor-not-allowed"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs",
                      isComplete
                        ? "bg-accent text-accent-foreground"
                        : isCurrent
                        ? "border border-accent text-accent"
                        : "border border-line text-muted"
                    )}
                  >
                    {isComplete ? <Check className="h-3.5 w-3.5" /> : index + 1}
                  </span>
                  {step.label}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Mobile: top progress bar */}
      <div className="mb-6 lg:hidden">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-wide text-muted">
            Step {currentStep + 1} of {EDITOR_STEPS.length}
          </span>
          <span className="text-sm font-medium text-ink">
            {EDITOR_STEPS[currentStep].label}
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
          <div
            className="h-full bg-accent transition-all"
            style={{
              width: `${((currentStep + 1) / EDITOR_STEPS.length) * 100}%`,
            }}
          />
        </div>
      </div>
    </>
  );
}