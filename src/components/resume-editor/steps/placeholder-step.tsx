"use client";

import { Construction } from "lucide-react";
import { StepNav } from "../step-nav";
import { useResumeEditorStore } from "@/store/resume-editor-store";

export function PlaceholderStep({ label }: { label: string }) {
  const nextStep = useResumeEditorStore((s) => s.nextStep);
  const prevStep = useResumeEditorStore((s) => s.prevStep);

  return (
    <div>
      <h2 className="font-display text-2xl text-ink">{label}</h2>
      <div className="mt-6 flex flex-col items-center gap-3 rounded-lg border border-dashed border-line py-16 text-center">
        <Construction className="h-6 w-6 text-muted" />
        <p className="text-sm text-muted">
          This step is being built next — navigation and saving for the
          earlier steps already works.
        </p>
      </div>
      <StepNav showBack onBack={prevStep} onContinue={nextStep} />
    </div>
  );
}