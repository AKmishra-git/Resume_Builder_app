"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Eye } from "lucide-react";

import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { StepIndicator } from "@/components/resume-editor/step-indicator";
import { PersonalInfoStep } from "@/components/resume-editor/steps/personal-info-step";
import { EducationStep } from "@/components/resume-editor/steps/education-step";
import { SkillsStep } from "@/components/resume-editor/steps/skills-step";
import { ProjectsStep } from "@/components/resume-editor/steps/projects-step";
import { ExperienceStep } from "@/components/resume-editor/steps/experience-step";
import { AchievementsStep } from "@/components/resume-editor/steps/achievements-step";
import { SummaryStep } from "@/components/resume-editor/steps/summary-step";
import { EDITOR_STEPS } from "@/components/resume-editor/steps-config";
import { useResumeEditorStore } from "@/store/resume-editor-store";

export default function ResumeEditorPage() {
  const params = useParams<{ resumeId: string }>();
  const router = useRouter();

  const loading = useResumeEditorStore((s) => s.loading);
  const loadError = useResumeEditorStore((s) => s.loadError);
  const currentStep = useResumeEditorStore((s) => s.currentStep);
  const loadResume = useResumeEditorStore((s) => s.loadResume);
  const reset = useResumeEditorStore((s) => s.reset);

  React.useEffect(() => {
    loadResume(params.resumeId);
    return () => reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.resumeId]);

  function renderStep() {
    switch (EDITOR_STEPS[currentStep].key) {
      case "personal-info":
        return <PersonalInfoStep />;
      case "education":
        return <EducationStep />;
      case "skills":
        return <SkillsStep />;
      case "projects":
        return <ProjectsStep />;
      case "experience":
        return <ExperienceStep />;
      case "achievements":
        return <AchievementsStep />;
      case "summary":
        return <SummaryStep />;
      default:
        return null;
    }
  }

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader />

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-muted">
              Resume Editor
            </span>
            <h1 className="mt-1 font-display text-2xl text-ink">
              Build your resume
            </h1>
          </div>
          <Link href={`/resume/${params.resumeId}/preview`}>
            <Button variant="outline" size="sm">
              <Eye className="h-3.5 w-3.5" />
              Preview
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-8 lg:grid-cols-[14rem_1fr]">
            <div className="hidden h-64 animate-pulse rounded-lg bg-surface lg:block" />
            <div className="h-96 animate-pulse rounded-lg bg-surface" />
          </div>
        ) : loadError ? (
          <div className="mt-10 rounded-lg border border-line bg-surface p-10 text-center">
            <p className="text-sm text-muted">
              Couldn&apos;t load this resume. It may not exist, or you may not
              have access to it.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => router.push("/my-resumes")}
            >
              Back to My Resumes
            </Button>
          </div>
        ) : (
          <div className="mt-10 flex flex-col gap-8 lg:flex-row">
            <StepIndicator />
            <div className="flex-1 rounded-lg border border-line bg-surface p-6 sm:p-8">
              {renderStep()}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}