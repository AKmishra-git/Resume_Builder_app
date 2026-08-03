"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Sparkles, Wand2, X, Plus, Loader2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/text-area";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StepNav } from "../step-nav";
import { useResumeEditorStore } from "@/store/resume-editor-store";

const EXPERIENCE_LEVELS = [
  { value: "fresher", label: "Fresher" },
  { value: "midlevel", label: "Mid-level" },
  { value: "senior", label: "Senior" },
];

export function SummaryStep() {
  const router = useRouter();
  const draft = useResumeEditorStore((s) => s.draft);
  const resumeId = useResumeEditorStore((s) => s.resumeId);
  const saving = useResumeEditorStore((s) => s.saving);
  const saveStep = useResumeEditorStore((s) => s.saveStep);
  const prevStep = useResumeEditorStore((s) => s.prevStep);

  const [summary, setSummary] = React.useState(draft?.summary || "");
  const [improving, setImproving] = React.useState(false);

  const [showAi, setShowAi] = React.useState(false);
  const [aiLevel, setAiLevel] = React.useState("midlevel");
  const [desiredRole, setDesiredRole] = React.useState("");
  const [aiSkills, setAiSkills] = React.useState<string[]>(
  () => draft?.skills?.flatMap((cat) => cat.items) || []
);
  const [skillInput, setSkillInput] = React.useState("");
  const [generating, setGenerating] = React.useState(false);

  function addSkill() {
    const trimmed = skillInput.trim();
    if (!trimmed || aiSkills.includes(trimmed)) {
      setSkillInput("");
      return;
    }
    setAiSkills((prev) => [...prev, trimmed]);
    setSkillInput("");
  }

  function removeSkill(skill: string) {
    setAiSkills((prev) => prev.filter((s) => s !== skill));
  }

  async function handleGenerate() {
    if (!desiredRole.trim()) {
      toast.error("Enter a desired role first");
      return;
    }
    if (aiSkills.length === 0) {
      toast.error("Add at least one skill first");
      return;
    }

    setGenerating(true);
    try {
      const res = await fetch("/api/ai/generateSummary", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experienceLevel: aiLevel,
          skills: aiSkills,
          desiredrole: desiredRole,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.message || "Couldn't generate a summary");
        return;
      }
      setSummary(json.data?.summary || summary);
      toast.success("Summary generated");
    } catch {
      toast.error("Couldn't reach the AI service. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleImprove() {
    if (!summary.trim()) {
      toast.error("Write something first, then improve it");
      return;
    }
    setImproving(true);
    try {
      const res = await fetch("/api/ai/improveContent", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: summary }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.message || "Couldn't improve this content");
        return;
      }
      setSummary(json.data?.improvedContent || summary);
      toast.success("Content improved");
    } catch {
      toast.error("Couldn't reach the AI service. Please try again.");
    } finally {
      setImproving(false);
    }
  }

  async function handleSaveAndPreview() {
    const ok = await saveStep({ summary });
    if (!ok) {
      toast.error("Couldn't save this step. Please try again.");
      return;
    }
    router.push(`/resume/${resumeId}/preview`);
  }

  return (
    <div>
      <h2 className="font-display text-2xl text-ink">Summary</h2>
      <p className="mt-1 text-sm text-muted">
        A short professional summary at the top of your resume.
      </p>

      <div className="mt-6 flex items-center justify-between">
        <span className="font-mono text-xs uppercase tracking-wide text-muted">
          Your summary
        </span>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setShowAi(!showAi)}
            className="flex items-center gap-1 text-xs text-accent hover:underline"
          >
            <Sparkles className="h-3 w-3" />
            Generate with AI
          </button>
          <button
            type="button"
            onClick={handleImprove}
            disabled={improving}
            className="flex items-center gap-1 text-xs text-accent hover:underline disabled:opacity-50"
          >
            {improving ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Wand2 className="h-3 w-3" />
            )}
            Improve with AI
          </button>
        </div>
      </div>

      {showAi && (
        <Card className="mt-2">
          <CardContent className="pt-6">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="summary-level">Experience level</Label>
                <select
                  id="summary-level"
                  value={aiLevel}
                  onChange={(e) => setAiLevel(e.target.value)}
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
                <Label htmlFor="summary-role">Desired role</Label>
                <Input
                  id="summary-role"
                  placeholder="e.g. Full Stack Developer"
                  value={desiredRole}
                  onChange={(e) => setDesiredRole(e.target.value)}
                />
              </div>
            </div>

            <div className="mt-4">
              <Label>Skills (pre-filled from your Skills step — edit as needed)</Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {aiSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1 text-sm text-ink"
                  >
                    {skill}
                    <button
                      type="button"
                      aria-label={`Remove ${skill}`}
                      onClick={() => removeSkill(skill)}
                      className="text-muted hover:text-danger"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <Input
                  placeholder="Add a skill"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addSkill();
                    }
                  }}
                />
                <Button type="button" variant="outline" size="sm" onClick={addSkill}>
                  <Plus className="h-3.5 w-3.5" />
                </Button>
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
          </CardContent>
        </Card>
      )}

      <Textarea
        className="mt-2"
        rows={6}
        placeholder="A concise professional summary..."
        value={summary}
        onChange={(e) => setSummary(e.target.value)}
      />

      <StepNav
        showBack
        onBack={prevStep}
        onContinue={handleSaveAndPreview}
        continueLabel="Save & Preview"
        loading={saving}
      />
    </div>
  );
}