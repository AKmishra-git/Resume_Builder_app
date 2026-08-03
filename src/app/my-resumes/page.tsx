"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { FileText, Plus, Pencil, Eye, Trash2 } from "lucide-react";

import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { resumeApi } from "@/lib/api-client";
import type { IResume } from "@/types/resume.types";

export default function MyResumesPage() {
  const [resumes, setResumes] = React.useState<IResume[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [creating, setCreating] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  React.useEffect(() => {
    let cancelled = false;

    async function load() {
      // TODO: GET /api/resume (list) doesn't exist on the backend yet — falls
      // back to an empty list rather than blocking the page when it 404s.
      try {
        const res = await resumeApi.list();
        if (!cancelled && res.success && res.data?.resumes) {
          setResumes(res.data.resumes);
        }
      } catch {
        /* endpoint not available yet */
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleCreate() {
    setCreating(true);
    try {
      const res = await resumeApi.create();
      if (!res.success) {
        toast.error(res.message || "Couldn't create a new resume");
        return;
      }
      toast.success(res.message || "Resume created");
      if (res.data?.resume) {
        setResumes((prev) => [res.data!.resume as IResume, ...prev]);
      }
    } catch {
      toast.error("Couldn't reach the server. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(resumeId: string) {
    setDeletingId(resumeId);
    try {
      const res = await resumeApi.remove(resumeId);
      if (!res.success) {
        toast.error(res.message || "Couldn't delete this resume");
        return;
      }
      toast.success("Resume deleted");
      setResumes((prev) => prev.filter((r) => r._id !== resumeId));
    } catch {
      toast.error("Couldn't reach the server. Please try again.");
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  }

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader />

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-muted">
              Library
            </span>
            <h1 className="mt-1 font-display text-3xl text-ink">My Resumes</h1>
          </div>
          <Button onClick={handleCreate} loading={creating}>
            <Plus className="h-4 w-4" />
            Create New Resume
          </Button>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-40 animate-pulse rounded-lg border border-line bg-surface"
              />
            ))}
          </div>
        ) : resumes.length === 0 ? (
          <Card className="mt-8">
            <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
              <FileText className="h-8 w-8 text-muted" />
              <p className="text-sm text-muted">
                You haven&apos;t created a resume yet.
              </p>
              <Button size="sm" onClick={handleCreate} loading={creating}>
                <Plus className="h-4 w-4" />
                Create your first resume
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {resumes.map((resume) => (
              <Card key={resume._id} className="flex flex-col justify-between">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <FileText className="h-5 w-5 text-accent" />
                  </div>
                  <p className="mt-3 font-medium text-ink">
                    {resume.title || "Untitled Resume"}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-muted">
                    {resume.personalInfo?.fullname || "No name yet"}
                  </p>
                </CardContent>

                <CardContent className="flex items-center gap-2 border-t border-line pt-4">
                  <Link href={`/resume/${resume._id}/edit`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                  </Link>
                  <Link href={`/resume/${resume._id}/preview`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </Button>
                  </Link>

                  {confirmDeleteId === resume._id ? (
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-danger"
                        loading={deletingId === resume._id}
                        onClick={() => handleDelete(resume._id!)}
                      >
                        Confirm
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete resume"
                      onClick={() => setConfirmDeleteId(resume._id!)}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-danger" />
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}