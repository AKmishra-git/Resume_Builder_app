"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, RefreshCw, CheckCircle2, AlertTriangle, Lightbulb } from "lucide-react";

import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScoreGauge } from "@/components/resume-editor/score-gauge";
import { resumeApi } from "@/lib/api-client";
import { flattenResumeToText } from "@/lib/flatten-resume";
import type { IResume } from "@/types/resume.types";

interface AtsAnalysis {
  atsScore: number;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  sectionScores: Record<string, number>;
}

export default function AtsAnalysisPage() {
  const params = useParams<{ resumeId: string }>();
  const router = useRouter();

  const [resume, setResume] = React.useState<IResume | null>(null);
  const [analysis, setAnalysis] = React.useState<AtsAnalysis | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [analyzing, setAnalyzing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const runAnalysis = React.useCallback(async (resumeData: IResume) => {
    setAnalyzing(true);
    setError(null);
    try {
      const resumeContent = flattenResumeToText(resumeData);
      const res = await fetch("/api/ai/ats_score", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeContent }),
      });
      const json = await res.json();
      if (!json.success) {
        setError(json.message || "Couldn't analyze this resume");
        return;
      }
      setAnalysis(json.data?.atsAnalysis || null);
    } catch {
      setError("Couldn't reach the AI service. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  }, []);

  React.useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await resumeApi.get(params.resumeId);
        if (!cancelled && res.success && res.data?.resume) {
          setResume(res.data.resume);
          setLoading(false);
          await runAnalysis(res.data.resume);
        } else if (!cancelled) {
          setError("Couldn't load this resume.");
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError("Couldn't load this resume.");
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.resumeId]);

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader />

      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="flex items-center justify-between">
          <div>
            <Link
              href={`/resume/${params.resumeId}/preview`}
              className="flex items-center gap-1 text-xs text-muted hover:text-ink"
            >
              <ArrowLeft className="h-3 w-3" />
              Back to Preview
            </Link>
            <h1 className="mt-2 font-display text-2xl text-ink">ATS Analysis</h1>
          </div>
          {resume && !loading && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => runAnalysis(resume)}
              loading={analyzing}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Re-run analysis
            </Button>
          )}
        </div>

        {loading || analyzing ? (
          <div className="mt-10 flex flex-col items-center gap-3 rounded-lg border border-line bg-surface py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-line border-t-accent" />
            <p className="text-sm text-muted">
              {loading ? "Loading your resume..." : "Analyzing your resume — this can take a few seconds..."}
            </p>
          </div>
        ) : error ? (
          <div className="mt-10 rounded-lg border border-line bg-surface p-10 text-center">
            <p className="text-sm text-muted">{error}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => router.push("/my-resumes")}
            >
              Back to My Resumes
            </Button>
          </div>
        ) : analysis ? (
          <div className="mt-8 space-y-6">
            {/* Score + summary */}
            <Card>
              <CardContent className="flex flex-col items-center gap-6 pt-6 sm:flex-row sm:items-start">
                <ScoreGauge score={analysis.atsScore} />
                <div className="flex-1">
                  <span className="font-mono text-xs uppercase tracking-wide text-muted">
                    Overview
                  </span>
                  <p className="mt-1 text-sm leading-relaxed text-ink">{analysis.summary}</p>
                </div>
              </CardContent>
            </Card>

            {/* Section scores */}
            {analysis.sectionScores && Object.keys(analysis.sectionScores).length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Section Scores</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {Object.entries(analysis.sectionScores).map(([section, score]) => (
                    <div key={section}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-ink">{section}</span>
                        <span className="font-mono text-xs text-muted">{score}/100</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-line">
                        <div
                          className="h-full rounded-full bg-accent transition-all"
                          style={{ width: `${Math.max(0, Math.min(100, score))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Strengths / Weaknesses / Suggestions */}
            <div className="grid gap-6 sm:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <CheckCircle2 className="h-4 w-4 text-accent" />
                    Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-ink">
                    {analysis.strengths?.map((item, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-accent">+</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <AlertTriangle className="h-4 w-4 text-danger" />
                    Weaknesses
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-ink">
                    {analysis.weaknesses?.map((item, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-danger">−</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Lightbulb className="h-4 w-4 text-muted" />
                    Suggestions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-ink">
                    {analysis.suggestions?.map((item, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-muted">→</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}