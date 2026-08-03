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
import type { Iprojects } from "@/types/resume.types";

interface ProjectDraft {
  projectname: string;
  description: string;
  githubUrl: string;
  liveUrl: string;
  techStack: string[];
  techInput: string;
  showAi: boolean;
  aiLevel: string;
  aiRole: string;
  generating: boolean;
  improving: boolean;
}

const EXPERIENCE_LEVELS = [
  { value: "fresher", label: "Fresher" },
  { value: "midlevel", label: "Mid-level" },
  { value: "senior", label: "Senior" },
];

function emptyProject(): ProjectDraft {
  return {
    projectname: "",
    description: "",
    githubUrl: "",
    liveUrl: "",
    techStack: [],
    techInput: "",
    showAi: false,
    aiLevel: "midlevel",
    aiRole: "",
    generating: false,
    improving: false,
  };
}

function fromResume(p: Iprojects): ProjectDraft {
  return {
    projectname: p.projectname || "",
    description: p.description || "",
    githubUrl: p.githubUrl || "",
    liveUrl: p.liveUrl || "",
    techStack: p.techStack || [],
    techInput: "",
    showAi: false,
    aiLevel: "midlevel",
    aiRole: "",
    generating: false,
    improving: false,
  };
}

export function ProjectsStep() {
  const draft = useResumeEditorStore((s) => s.draft);
  const saving = useResumeEditorStore((s) => s.saving);
  const saveStep = useResumeEditorStore((s) => s.saveStep);
  const nextStep = useResumeEditorStore((s) => s.nextStep);
  const prevStep = useResumeEditorStore((s) => s.prevStep);

  const [projects, setProjects] = React.useState<ProjectDraft[]>(() =>
    draft?.projects && draft.projects.length > 0
      ? draft.projects.map(fromResume)
      : [emptyProject()]
  );

  function updateProject(index: number, patch: Partial<ProjectDraft>) {
    setProjects((prev) =>
      prev.map((p, i) => (i === index ? { ...p, ...patch } : p))
    );
  }

  function addProject() {
    setProjects((prev) => [...prev, emptyProject()]);
  }

  function removeProject(index: number) {
    setProjects((prev) => prev.filter((_, i) => i !== index));
  }

  function addTech(index: number) {
    const project = projects[index];
    const trimmed = project.techInput.trim();
    if (!trimmed) return;
    if (project.techStack.includes(trimmed)) {
      updateProject(index, { techInput: "" });
      return;
    }
    updateProject(index, {
      techStack: [...project.techStack, trimmed],
      techInput: "",
    });
  }

  function removeTech(index: number, tech: string) {
    updateProject(index, {
      techStack: projects[index].techStack.filter((t) => t !== tech),
    });
  }

  async function handleGenerate(index: number) {
    const project = projects[index];
    if (!project.aiRole.trim()) {
      toast.error("Enter a desired role first");
      return;
    }
    if (project.techStack.length === 0) {
      toast.error("Add at least one tech stack tag first");
      return;
    }

    updateProject(index, { generating: true });
    try {
      const res = await fetch("/api/ai/generateProjects", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experienceLevel: project.aiLevel,
          desiredrole: project.aiRole,
          techStack: project.techStack,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.message || "Couldn't generate a description");
        return;
      }
      updateProject(index, {
        description: json.data?.projectDescription || project.description,
      });
      toast.success("Description generated");
    } catch {
      toast.error("Couldn't reach the AI service. Please try again.");
    } finally {
      updateProject(index, { generating: false });
    }
  }

  async function handleImprove(index: number) {
    const project = projects[index];
    if (!project.description.trim()) {
      toast.error("Write something first, then improve it");
      return;
    }

    updateProject(index, { improving: true });
    try {
      const res = await fetch("/api/ai/improveContent", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: project.description }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.message || "Couldn't improve this content");
        return;
      }
      updateProject(index, {
        description: json.data?.improvedContent || project.description,
      });
      toast.success("Content improved");
    } catch {
      toast.error("Couldn't reach the AI service. Please try again.");
    } finally {
      updateProject(index, { improving: false });
    }
  }

  async function handleContinue() {
    const hasEmptyRequired = projects.some((p) => !p.projectname.trim());
    if (hasEmptyRequired) {
      toast.error("Every project needs a name");
      return;
    }

    const payload: Iprojects[] = projects.map((p) => ({
      projectname: p.projectname,
      description: p.description,
      githubUrl: p.githubUrl,
      liveUrl: p.liveUrl,
      techStack: p.techStack,
    }));

    const ok = await saveStep({ projects: payload });
    if (!ok) {
      toast.error("Couldn't save this step. Please try again.");
      return;
    }
    nextStep();
  }

  return (
    <div>
      <h2 className="font-display text-2xl text-ink">Projects</h2>
      <p className="mt-1 text-sm text-muted">
        Showcase what you&apos;ve built. AI can help write and refine each description.
      </p>

      <div className="mt-6 space-y-6">
        {projects.map((project, index) => (
          <Card key={index}>
            <CardContent className="space-y-4 pt-6">
              <div className="flex items-start justify-between gap-4">
                <div className="grid flex-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor={`project-name-${index}`}>Project name</Label>
                    <Input
                      id={`project-name-${index}`}
                      value={project.projectname}
                      onChange={(e) =>
                        updateProject(index, { projectname: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`project-github-${index}`}>GitHub URL</Label>
                    <Input
                      id={`project-github-${index}`}
                      placeholder="https://github.com/..."
                      value={project.githubUrl}
                      onChange={(e) =>
                        updateProject(index, { githubUrl: e.target.value })
                      }
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`project-live-${index}`}>Live URL</Label>
                    <Input
                      id={`project-live-${index}`}
                      placeholder="https://..."
                      value={project.liveUrl}
                      onChange={(e) =>
                        updateProject(index, { liveUrl: e.target.value })
                      }
                    />
                  </div>
                </div>

                {projects.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove project"
                    onClick={() => removeProject(index)}
                  >
                    <Trash2 className="h-4 w-4 text-danger" />
                  </Button>
                )}
              </div>

              {/* Tech stack tags */}
              <div>
                <Label>Tech stack</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1 text-sm text-ink"
                    >
                      {tech}
                      <button
                        type="button"
                        aria-label={`Remove ${tech}`}
                        onClick={() => removeTech(index, tech)}
                        className="text-muted hover:text-danger"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <Input
                    placeholder="e.g. React"
                    value={project.techInput}
                    onChange={(e) =>
                      updateProject(index, { techInput: e.target.value })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTech(index);
                      }
                    }}
                  />
                  <Button type="button" variant="outline" size="sm" onClick={() => addTech(index)}>
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Description */}
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor={`project-desc-${index}`}>Description</Label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateProject(index, { showAi: !project.showAi })
                      }
                      className="flex items-center gap-1 text-xs text-accent hover:underline"
                    >
                      <Sparkles className="h-3 w-3" />
                      Generate with AI
                    </button>
                    <button
                      type="button"
                      onClick={() => handleImprove(index)}
                      disabled={project.improving}
                      className="flex items-center gap-1 text-xs text-accent hover:underline disabled:opacity-50"
                    >
                      {project.improving ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Wand2 className="h-3 w-3" />
                      )}
                      Improve with AI
                    </button>
                  </div>
                </div>

                {project.showAi && (
                  <div className="mt-2 rounded-md border border-line bg-paper p-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <select
                        value={project.aiLevel}
                        onChange={(e) =>
                          updateProject(index, { aiLevel: e.target.value })
                        }
                        className="flex h-9 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink focus-ring"
                      >
                        {EXPERIENCE_LEVELS.map((level) => (
                          <option key={level.value} value={level.value}>
                            {level.label}
                          </option>
                        ))}
                      </select>
                      <Input
                        placeholder="Desired role"
                        value={project.aiRole}
                        onChange={(e) =>
                          updateProject(index, { aiRole: e.target.value })
                        }
                      />
                    </div>
                    <Button
                      type="button"
                      variant="accent"
                      size="sm"
                      className="mt-3"
                      onClick={() => handleGenerate(index)}
                      loading={project.generating}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Generate
                    </Button>
                  </div>
                )}

                <Textarea
                  id={`project-desc-${index}`}
                  className="mt-2"
                  rows={5}
                  value={project.description}
                  onChange={(e) =>
                    updateProject(index, { description: e.target.value })
                  }
                />
              </div>
            </CardContent>
          </Card>
        ))}

        <Button type="button" variant="outline" size="sm" onClick={addProject}>
          <Plus className="h-3.5 w-3.5" />
          Add project
        </Button>
      </div>

      <StepNav showBack onBack={prevStep} onContinue={handleContinue} loading={saving} />
    </div>
  );
}