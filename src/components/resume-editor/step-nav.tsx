"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function StepNav({
  onBack,
  onContinue,
  showBack,
  continueLabel = "Save & Continue",
  loading,
}: {
  onBack: () => void;
  onContinue: () => void;
  showBack: boolean;
  continueLabel?: string;
  loading?: boolean;
}) {
  return (
    <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
      {showBack ? (
        <Button type="button" variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
      ) : (
        <span />
      )}
      <Button type="button" onClick={onContinue} loading={loading}>
        {continueLabel}
        <ArrowRight className="h-4 w-4" />
      </Button>
    </div>
  );
}