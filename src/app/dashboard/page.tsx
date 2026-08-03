"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus, FileText, Gauge, Folder } from "lucide-react";

import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { authApi, resumeApi } from "@/lib/api-client";
import type { IResume } from "@/types/resume.types";

export default function DashboardPage() {
  const router = useRouter();
  const [userName, setUserName] = React.useState<string | undefined>();
  const [resumes, setResumes] = React.useState<IResume[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [creating, setCreating] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const meRes = await authApi.me();
        if (!cancelled && meRes.success && meRes.data?.user) {
          setUserName(meRes.data.user.name);
        }
      } catch {
        /* not logged in / session check failed — dashboard still renders with a generic greeting */
      }

      // /api/resume (list) is not built yet either — same graceful fallback.
      try {
        const listRes = await resumeApi.list();
        if (!cancelled && listRes.success && listRes.data?.resumes) {
          setResumes(listRes.data.resumes);
        }
      } catch {
        /* endpoint not available yet — dashboard just shows an empty recent list */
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
      const newId = res.data?.resume?._id;
      if (newId) {
        router.push(`/resume/${newId}/edit`);
      } else {
        // TODO: backend's create endpoint doesn't return the new resume's _id yet.
        // Falling back to My Resumes so the user can open what was just created.
        router.push("/my-resumes");
      }
    } catch {
      toast.error("Couldn't reach the server. Please try again.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader userName={userName} />

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-muted">
              Dashboard
            </span>
            <h1 className="mt-1 font-display text-3xl text-ink">
              {userName ? `Welcome back, ${userName.split(" ")[0]}` : "Welcome back"}
            </h1>
          </div>
          <Button onClick={handleCreate} loading={creating}>
            <Plus className="h-4 w-4" />
            Create New Resume
          </Button>
        </div>

        {/* Quick stats */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
              <CardDescription>Total Resumes</CardDescription>
              <FileText className="h-4 w-4 text-muted" />
            </CardHeader>
            <CardContent>
              <span className="font-mono text-3xl text-ink">
                {loading ? "—" : resumes.length}
              </span>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
              <CardDescription>Latest ATS Score</CardDescription>
              <Gauge className="h-4 w-4 text-muted" />
            </CardHeader>
            <CardContent>
              {/* ATS scores aren't stored on the resume yet — populated once the
                  ATS Analysis feature (later phase) persists a score. */}
              <span className="font-mono text-3xl text-ink">—</span>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
              <CardDescription>In Progress</CardDescription>
              <Folder className="h-4 w-4 text-muted" />
            </CardHeader>
            <CardContent>
              <span className="font-mono text-3xl text-ink">
                {loading ? "—" : resumes.filter((r) => !r.summary).length}
              </span>
            </CardContent>
          </Card>
        </div>

        {/* Recent resumes */}
        <div className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-ink">Recent Resumes</h2>
            <Link
              href="/my-resumes"
              className="text-sm text-accent hover:underline"
            >
              View all
            </Link>
          </div>

          {loading ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-lg border border-line bg-surface"
                />
              ))}
            </div>
          ) : resumes.length === 0 ? (
            <Card className="mt-4">
              <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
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
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {resumes.slice(0, 4).map((resume) => (
                <Link key={resume._id} href={`/resume/${resume._id}/edit`}>
                  <Card className="transition-colors hover:border-accent">
                    <CardContent className="flex items-center justify-between py-5">
                      <div>
                        <p className="font-medium text-ink">
                          {resume.title || "Untitled Resume"}
                        </p>
                        <p className="mt-0.5 font-mono text-xs text-muted">
                          {resume.personalInfo?.fullname || "No name yet"}
                        </p>
                      </div>
                      <FileText className="h-4 w-4 text-muted" />
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}