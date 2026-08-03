"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Pencil, Gauge, Download, Loader2 } from "lucide-react";

import { AppHeader } from "@/components/app-header";
import { Button } from "@/components/ui/button";
import { ResumeDocument } from "@/components/resume-editor/resume-document";
import { resumeApi } from "@/lib/api-client";
import type { IResume } from "@/types/resume.types";

function sanitizeFilename(name: string) {
  return (name || "resume").trim().replace(/[^a-z0-9\-_ ]/gi, "").replace(/\s+/g, "-") || "resume";
}

export default function ResumePreviewPage() {
  const params = useParams<{ resumeId: string }>();
  const router = useRouter();

  const [resume, setResume] = React.useState<IResume | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState(false);
  const [downloading, setDownloading] = React.useState(false);

  const documentRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await resumeApi.get(params.resumeId);
        if (!cancelled && res.success && res.data?.resume) {
          setResume(res.data.resume);
        } else if (!cancelled) {
          setLoadError(true);
        }
      } catch {
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [params.resumeId]);

  async function handleDownloadPdf() {
    if (!documentRef.current || !resume) return;
    setDownloading(true);
    try {
      const [{ domToCanvas }, { default: jsPDF }] = await Promise.all([
        import("modern-screenshot"),
        import("jspdf"),
      ]);

      const canvas = await domToCanvas(documentRef.current, {
        scale: 2,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ unit: "mm", format: "a4" });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgHeight = (canvas.height * pageWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, pageWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, pageWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`${sanitizeFilename(resume.title || resume.personalInfo?.fullname || "resume")}.pdf`);
      toast.success("PDF downloaded");
    } catch (error) {
      console.error("PDF generation failed:", error);
      toast.error("Couldn't generate the PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader />

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-muted">
              Preview
            </span>
            <h1 className="mt-1 font-display text-2xl text-ink">
              {resume?.title || "Your Resume"}
            </h1>
          </div>

          <div className="flex gap-2">
            <Link href={`/resume/${params.resumeId}/edit`}>
              <Button variant="outline" size="sm">
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Button>
            </Link>
            <Link href={`/resume/${params.resumeId}/ats-analysis`}>
              <Button variant="outline" size="sm">
                <Gauge className="h-3.5 w-3.5" />
                Run ATS Analysis
              </Button>
            </Link>
            <Button size="sm" onClick={handleDownloadPdf} loading={downloading}>
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="mt-10 flex justify-center">
            <div className="h-[297mm] w-[210mm] max-w-full animate-pulse rounded-md bg-surface" />
          </div>
        ) : loadError || !resume ? (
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
          <div className="mt-10 overflow-x-auto">
            <div className="mx-auto w-fit shadow-xl">
              <div ref={documentRef}>
                <ResumeDocument resume={resume} />
              </div>
            </div>
          </div>
        )}

        {downloading && (
          <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted">
            <Loader2 className="h-3 w-3 animate-spin" />
            Generating your PDF...
          </p>
        )}
      </main>
    </div>
  );
}