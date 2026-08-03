import { CheckCircle2 } from "lucide-react";

const points = [
  "AI-generated summaries, skills, and experience tailored to your role",
  "Live ATS scoring — see exactly how you'll read to a screening system",
  "Export a polished, print-ready PDF in one click",
];

export function AuthBrandPanel() {
  return (
    <div className="paper-texture relative hidden h-full flex-col justify-between bg-ink px-12 py-10 text-paper lg:flex">
      <div>
        <span className="font-mono text-xs uppercase tracking-widest text-paper/60">
          Resume Builder
        </span>
        <h1 className="mt-6 font-display text-4xl leading-tight">
          Write it once.
          <br />
          Pass every screen.
        </h1>
        <p className="mt-4 max-w-sm text-sm text-paper/70">
          A resume tool built around what actually gets you through an
          Applicant Tracking System — not just what looks nice on paper.
        </p>
      </div>

      <ul className="space-y-4">
        {points.map((point) => (
          <li key={point} className="flex gap-3 text-sm text-paper/80">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <span>{point}</span>
          </li>
        ))}
      </ul>

      <p className="font-mono text-xs text-paper/40">
        &copy; {new Date().getFullYear()} Resume Builder
      </p>
    </div>
  );
}