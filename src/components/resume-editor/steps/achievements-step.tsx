"use client";

import * as React from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StepNav } from "../step-nav";
import { useResumeEditorStore } from "@/store/resume-editor-store";

export function AchievementsStep() {
  const draft = useResumeEditorStore((s) => s.draft);
  const saving = useResumeEditorStore((s) => s.saving);
  const saveStep = useResumeEditorStore((s) => s.saveStep);
  const nextStep = useResumeEditorStore((s) => s.nextStep);
  const prevStep = useResumeEditorStore((s) => s.prevStep);

  // Backed by the "certifications" field on IResume — relabeled in the UI
  // as "Achievements & Certifications" since the schema has no separate field.
  const [entries, setEntries] = React.useState<string[]>(() =>
    draft?.certifications && draft.certifications.length > 0
      ? draft.certifications
      : [""]
  );

  function updateEntry(index: number, value: string) {
    setEntries((prev) => prev.map((e, i) => (i === index ? value : e)));
  }

  function addEntry() {
    setEntries((prev) => [...prev, ""]);
  }

  function removeEntry(index: number) {
    setEntries((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleContinue() {
    const cleaned = entries.map((e) => e.trim()).filter((e) => e.length > 0);

    const ok = await saveStep({ certifications: cleaned });
    if (!ok) {
      toast.error("Couldn't save this step. Please try again.");
      return;
    }
    nextStep();
  }

  return (
    <div>
      <h2 className="font-display text-2xl text-ink">
        Achievements &amp; Certifications
      </h2>
      <p className="mt-1 text-sm text-muted">
        Awards, certifications, or notable achievements — one per line.
      </p>

      <div className="mt-6 space-y-3">
        {entries.map((entry, index) => (
          <div key={index} className="flex items-center gap-2">
            <Input
              placeholder="e.g. AWS Certified Solutions Architect"
              value={entry}
              onChange={(e) => updateEntry(index, e.target.value)}
            />
            {entries.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Remove entry"
                onClick={() => removeEntry(index)}
              >
                <Trash2 className="h-4 w-4 text-danger" />
              </Button>
            )}
          </div>
        ))}

        <Button type="button" variant="outline" size="sm" onClick={addEntry}>
          <Plus className="h-3.5 w-3.5" />
          Add another
        </Button>
      </div>

      <StepNav showBack onBack={prevStep} onContinue={handleContinue} loading={saving} />
    </div>
  );
}