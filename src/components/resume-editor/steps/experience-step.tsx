"use client";

import * as React from "react";
import { toast } from "sonner";
import { Sparkles, Wand2, X, Plus, Trash2, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/text-area";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StepNav } from "../step-nav";
import { useResumeEditorStore } from "@/store/resume-editor-store";
import type { IworkExperience } from "@/types/resume.types";

interface ExperienceDraft {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  currentlyWorking: boolean;
  description: string;

  // Generation-only inputs — not part of IworkExperience, never saved to the resume.
  techStack: string[];
  techInput: string;
  aiLevel: string;
  aiYears: string;
  showAi: boolean;
  generating: boolean;
  improving: boolean;
}

const EXPERIENCE_LEVELS = [
  { value: "fresher", label: "Fresher" },
  { value: "midlevel", label: "Mid-level" },
  { value: "senior", label: "Senior" },
];

function emptyExperience(): ExperienceDraft {
  return {
    company: "",
    position: "",
    startDate: "",
    endDate: "",
    currentlyWorking: false,
    description: "",
    techStack: [],
    techInput: "",
    aiLevel: "midlevel",
    aiYears: "",
    showAi: false,
    generating: false,
    improving: false,
  };
}

function fromResume(e: IworkExperience): ExperienceDraft {
  return {
    company: e.company || "",
    position: e.position || "",
    startDate: e.startDate || "",
    endDate: e.endDate || "",
    currentlyWorking: !e.endDate,
    description: e.description || "",
    techStack: [],
    techInput: "",
    aiLevel: "midlevel",
    aiYears: "",
    showAi: false,
    generating: false,
    improving: false,
  };
}

export function ExperienceStep() {
  const draft = useResumeEditorStore((s) => s.draft);
  const saving = useResumeEditorStore((s) => s.saving);
  const saveStep = useResumeEditorStore((s) => s.saveStep);
  const nextStep = useResumeEditorStore((s) => s.nextStep);
  const prevStep = useResumeEditorStore((s) => s.prevStep);

  const [experiences, setExperiences] = React.useState<ExperienceDraft[]>(() =>
    draft?.workExperience && draft.workExperience.length > 0
      ? draft.workExperience.map(fromResume)
      : [emptyExperience()]
  );

  function update(index: number, patch: Partial<ExperienceDraft>) {
    setExperiences((prev) =>
      prev.map((e, i) => (i === index ? { ...e, ...patch } : e))
    );
  }

  function addExperience() {
    setExperiences((prev) => [...prev, emptyExperience()]);
  }

  function removeExperience(index: number) {
    setExperiences((prev) => prev.filter((_, i) => i !== index));
  }

  function addTech(index: number) {
    const exp = experiences[index];
    const trimmed = exp.techInput.trim();
    if (!trimmed) return;
    if (exp.techStack.includes(trimmed)) {
      update(index, { techInput: "" });
      return;
    }
    update(index, { techStack: [...exp.techStack, trimmed], techInput: "" });
  }

  function removeTech(index: number, tech: string) {
    update(index, { techStack: experiences[index].techStack.filter((t) => t !== tech) });
  }

  async function handleGenerate(index: number) {
    const exp = experiences[index];
    if (!exp.position.trim()) {
      toast.error("Enter the position/job title first");
      return;
    }
    if (!exp.aiYears.trim()) {
      toast.error("Enter years of experience first");
      return;
    }
    if (exp.techStack.length === 0) {
      toast.error("Add at least one tech stack tag first");
      return;
    }

    update(index, { generating: true });
    try {
      const res = await fetch("/api/ai/generateExperience", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experienceLevel: exp.aiLevel,
          years_of_experience: exp.aiYears,
          techStack: exp.techStack,
          jobRole: exp.position,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.message || "Couldn't generate a description");
        return;
      }
      update(index, { description: json.data?.experienceDescription || exp.description });
      toast.success("Description generated");
    } catch {
      toast.error("Couldn't reach the AI service. Please try again.");
    } finally {
      update(index, { generating: false });
    }
  }

  async function handleImprove(index: number) {
    const exp = experiences[index];
    if (!exp.description.trim()) {
      toast.error("Write something first, then improve it");
      return;
    }

    update(index, { improving: true });
    try {
      const res = await fetch("/api/ai/improveContent", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: exp.description }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.message || "Couldn't improve this content");
        return;
      }
      update(index, { description: json.data?.improvedContent || exp.description });
      toast.success("Content improved");
    } catch {
      toast.error("Couldn't reach the AI service. Please try again.");
    } finally {
      update(index, { improving: false });
    }
  }

  async function handleContinue() {
    const missingRequired = experiences.some(
      (e) => !e.company.trim() || !e.position.trim() || !e.startDate.trim()
    );
    if (missingRequired) {
      toast.error("Company, position, and start date are required for every entry");
      return;
    }

    const payload: IworkExperience[] = experiences.map((e) => ({
      company: e.company,
      position: e.position,
      startDate: e.startDate,
      endDate: e.currentlyWorking ? "" : e.endDate,
      description: e.description,
    }));

    const ok = await saveStep({ workExperience: payload });
    if (!ok) {
      toast.error("Couldn't save this step. Please try again.");
      return;
    }
    nextStep();
  }

  return (
    <div>
      <h2 className="font-display text-2xl text-ink">Experience</h2>
      <p className="mt-1 text-sm text-muted">
        Your work history, most recent first.
      </p>

      <div className="mt-6 space-y-6">
        {experiences.map((exp, index) => (
          <Card key={index}>
            <CardContent className="space-y-4 pt-6">
              <div className="flex items-start justify-between gap-4">
                <div className="grid flex-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor={`exp-company-${index}`}>Company</Label>
                    <Input
                      id={`exp-company-${index}`}
                      value={exp.company}
                      onChange={(e) => update(index, { company: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`exp-position-${index}`}>Position</Label>
                    <Input
                      id={`exp-position-${index}`}
                      value={exp.position}
                      onChange={(e) => update(index, { position: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`exp-start-${index}`}>Start date</Label>
                    <Input
                      id={`exp-start-${index}`}
                      placeholder="Jan 2023"
                      value={exp.startDate}
                      onChange={(e) => update(index, { startDate: e.target.value })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`exp-end-${index}`}>End date</Label>
                    <Input
                      id={`exp-end-${index}`}
                      placeholder="Dec 2024"
                      disabled={exp.currentlyWorking}
                      value={exp.currentlyWorking ? "" : exp.endDate}
                      onChange={(e) => update(index, { endDate: e.target.value })}
                    />
                    <label className="flex items-center gap-2 pt-1 text-xs text-muted">
                      <input
                        type="checkbox"
                        checked={exp.currentlyWorking}
                        onChange={(e) =>
                          update(index, {
                            currentlyWorking: e.target.checked,
                            endDate: e.target.checked ? "" : exp.endDate,
                          })
                        }
                        className="h-3.5 w-3.5 rounded border-line accent-[hsl(var(--accent))]"
                      />
                      Currently working here
                    </label>
                  </div>
                </div>

                {experiences.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove experience"
                    onClick={() => removeExperience(index)}
                  >
                    <Trash2 className="h-4 w-4 text-danger" />
                  </Button>
                )}
              </div>

              {/* Description */}
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor={`exp-desc-${index}`}>Description</Label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => update(index, { showAi: !exp.showAi })}
                      className="flex items-center gap-1 text-xs text-accent hover:underline"
                    >
                      <Sparkles className="h-3 w-3" />
                      Generate with AI
                    </button>
                    <button
                      type="button"
                      onClick={() => handleImprove(index)}
                      disabled={exp.improving}
                      className="flex items-center gap-1 text-xs text-accent hover:underline disabled:opacity-50"
                    >
                      {exp.improving ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Wand2 className="h-3 w-3" />
                      )}
                      Improve with AI
                    </button>
                  </div>
                </div>

                {exp.showAi && (
                  <div className="mt-2 rounded-md border border-line bg-paper p-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <select
                        value={exp.aiLevel}
                        onChange={(e) => update(index, { aiLevel: e.target.value })}
                        className="flex h-9 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink focus-ring"
                      >
                        {EXPERIENCE_LEVELS.map((level) => (
                          <option key={level.value} value={level.value}>
                            {level.label}
                          </option>
                        ))}
                      </select>
                      <Input
                        placeholder="Years of experience"
                        value={exp.aiYears}
                        onChange={(e) => update(index, { aiYears: e.target.value })}
                      />
                    </div>

                    <p className="mt-2 text-xs text-muted">
                      Job role: <span className="text-ink">{exp.position || "— enter Position above —"}</span>
                    </p>

                    <div className="mt-3">
                      <Label>Tech stack used</Label>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {exp.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs text-ink"
                          >
                            {tech}
                            <button
                              type="button"
                              aria-label={`Remove ${tech}`}
                              onClick={() => removeTech(index, tech)}
                              className="text-muted hover:text-danger"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="mt-2 flex gap-2">
                        <Input
                          placeholder="e.g. Node.js"
                          value={exp.techInput}
                          onChange={(e) => update(index, { techInput: e.target.value })}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addTech(index);
                            }
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => addTech(index)}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="accent"
                      size="sm"
                      className="mt-3"
                      onClick={() => handleGenerate(index)}
                      loading={exp.generating}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Generate
                    </Button>
                  </div>
                )}

                <Textarea
                  id={`exp-desc-${index}`}
                  className="mt-2"
                  rows={5}
                  value={exp.description}
                  onChange={(e) => update(index, { description: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>
        ))}

        <Button type="button" variant="outline" size="sm" onClick={addExperience}>
          <Plus className="h-3.5 w-3.5" />
          Add experience
        </Button>
      </div>

      <StepNav showBack onBack={prevStep} onContinue={handleContinue} loading={saving} />
    </div>
  );
}