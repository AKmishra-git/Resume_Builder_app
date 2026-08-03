"use client";

import * as React from "react";
import { toast } from "sonner";
import { Sparkles, X, Plus, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StepNav } from "../step-nav";
import { useResumeEditorStore } from "@/store/resume-editor-store";
import type { Iskillcategory } from "@/types/resume.types";

const EXPERIENCE_LEVELS = [
  { value: "fresher", label: "Fresher" },
  { value: "midlevel", label: "Mid-level" },
  { value: "senior", label: "Senior" },
];

// Same fixed categories the AI endpoint uses — manual entries pick from this
// list too, so everything stays consistently grouped.
const CATEGORIES = [
  "Programming Languages",
  "Frameworks & Libraries",
  "Databases",
  "Tools & Platforms",
  "Cloud & DevOps",
  "Core Concepts",
];

function mergeCategories(
  base: Iskillcategory[],
  incoming: Iskillcategory[]
): Iskillcategory[] {
  const result = base.map((c) => ({ category: c.category, items: [...c.items] }));

  for (const inCat of incoming) {
    const existing = result.find((c) => c.category === inCat.category);
    if (existing) {
      for (const item of inCat.items) {
        if (!existing.items.includes(item)) existing.items.push(item);
      }
    } else {
      result.push({ category: inCat.category, items: [...inCat.items] });
    }
  }

  return result;
}

export function SkillsStep() {
  const draft = useResumeEditorStore((s) => s.draft);
  const saving = useResumeEditorStore((s) => s.saving);
  const saveStep = useResumeEditorStore((s) => s.saveStep);
  const nextStep = useResumeEditorStore((s) => s.nextStep);
  const prevStep = useResumeEditorStore((s) => s.prevStep);

  const [categories, setCategories] = React.useState<Iskillcategory[]>(
    draft?.skills || []
  );

  const [manualCategory, setManualCategory] = React.useState(CATEGORIES[0]);
  const [manualInput, setManualInput] = React.useState("");

  const [showGenerate, setShowGenerate] = React.useState(false);
  const [experienceLevel, setExperienceLevel] = React.useState("midlevel");
  const [desiredRole, setDesiredRole] = React.useState("");
  const [generating, setGenerating] = React.useState(false);

  function addSkill(category: string, item: string) {
    const trimmed = item.trim();
    if (!trimmed) return;
    setCategories((prev) => mergeCategories(prev, [{ category, items: [trimmed] }]));
  }

  function removeSkill(category: string, item: string) {
    setCategories((prev) =>
      prev
        .map((c) =>
          c.category === category
            ? { ...c, items: c.items.filter((i) => i !== item) }
            : c
        )
        .filter((c) => c.items.length > 0)
    );
  }

  function handleManualAdd() {
    addSkill(manualCategory, manualInput);
    setManualInput("");
  }

  async function handleGenerate() {
    if (!desiredRole.trim()) {
      toast.error("Enter a desired role first");
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/generateSkills", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ experienceLevel, desiredrole: desiredRole }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.message || "Couldn't generate skills");
        return;
      }
      const generated: Iskillcategory[] = json.data?.skills?.skills || [];
      setCategories((prev) => mergeCategories(prev, generated));
      toast.success("Skills generated and merged in");
    } catch {
      toast.error("Couldn't reach the AI service. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleContinue() {
    const ok = await saveStep({ skills: categories });
    if (!ok) {
      toast.error("Couldn't save this step. Please try again.");
      return;
    }
    nextStep();
  }

  return (
    <div>
      <h2 className="font-display text-2xl text-ink">Skills</h2>
      <p className="mt-1 text-sm text-muted">
        Grouped by category. Add manually, or let AI suggest a set tailored to your role.
      </p>

      {/* Current skills, grouped by category */}
      <div className="mt-6 space-y-5">
        {categories.length === 0 && (
          <p className="text-sm text-muted">No skills added yet.</p>
        )}
        {categories.map((cat) => (
          <div key={cat.category}>
            <span className="font-mono text-xs uppercase tracking-wide text-muted">
              {cat.category}
            </span>
            <div className="mt-2 flex flex-wrap gap-2">
              {cat.items.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-sm text-ink"
                >
                  {item}
                  <button
                    type="button"
                    aria-label={`Remove ${item}`}
                    onClick={() => removeSkill(cat.category, item)}
                    className="text-muted hover:text-danger"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        ))}

        {/* Manual add */}
        <div className="grid gap-2 sm:grid-cols-[minmax(0,180px)_1fr_auto]">
          <select
            value={manualCategory}
            onChange={(e) => setManualCategory(e.target.value)}
            className="flex h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink focus-ring"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <Input
            placeholder="Add a skill, e.g. TypeScript"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleManualAdd();
              }
            }}
          />
          <Button type="button" variant="outline" onClick={handleManualAdd}>
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
      </div>

      {/* AI generation panel */}
      <div className="mt-8 border-t border-line pt-6">
        {!showGenerate ? (
          <Button type="button" variant="accent" onClick={() => setShowGenerate(true)}>
            <Sparkles className="h-4 w-4" />
            Generate with AI
          </Button>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="experienceLevel">Experience level</Label>
                  <select
                    id="experienceLevel"
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink focus-ring"
                  >
                    {EXPERIENCE_LEVELS.map((level) => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="desiredRole">Desired role</Label>
                  <Input
                    id="desiredRole"
                    placeholder="e.g. Frontend Developer"
                    value={desiredRole}
                    onChange={(e) => setDesiredRole(e.target.value)}
                  />
                </div>
              </div>

              <Button
                type="button"
                variant="accent"
                size="sm"
                className="mt-4"
                onClick={handleGenerate}
                loading={generating}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Generate
              </Button>

              {generating && (
                <p className="mt-3 flex items-center gap-2 text-xs text-muted">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  This can take a few seconds...
                </p>
              )}

              <p className="mt-3 text-xs text-muted">
                Generated skills are automatically merged into the category
                groups above — nothing here gets overwritten.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      <StepNav showBack onBack={prevStep} onContinue={handleContinue} loading={saving} />
    </div>
  );
}