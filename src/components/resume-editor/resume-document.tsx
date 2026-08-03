import type { IResume } from "@/types/resume.types";

// This component always renders as light "paper" regardless of the app's
// dark/light theme — a resume should look the same whether you're viewing
// it in dark mode or not.
//
// IMPORTANT: every color here is a plain hex value via inline style, never
// a Tailwind color utility class (e.g. NOT `text-neutral-900`). Tailwind v4's
// built-in palette compiles to the modern `oklch()` CSS color format, which
// html2canvas (used for PDF export) cannot parse — it silently fails the
// capture. Structural/layout classes (flex, spacing, font-weight, etc.) are
// still fine to use since those aren't color-related.

const COLORS = {
  text: "#171717",
  textMuted: "#525252",
  textFaint: "#737373",
  border: "#d4d4d4",
  background: "#ffffff",
};

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-5">
      <h2
        className="mb-2 border-b pb-1 text-sm font-bold uppercase tracking-wide"
        style={{ borderColor: COLORS.border, color: COLORS.text }}
      >
        {title}
      </h2>
      {children}
    </div>
  );
}

// Renders AI-generated (or manually written) descriptions as a real bullet
// list whenever the text has multiple lines — regardless of whether each
// line happens to start with "-", "•", or "*" — stripping any such marker
// if present. A single-line description renders as a plain paragraph
// instead, since one bullet point on its own looks odd.
function DescriptionText({ text }: { text: string }) {
  const bulletPattern = /^[-•*]\s+/;
  const lines = text
    .split("\n")
    .map((line) => line.trim().replace(bulletPattern, ""))
    .filter(Boolean);

  if (lines.length > 1) {
    return (
      <ul
        className="mt-1 list-disc space-y-1 pl-5 text-sm leading-relaxed"
        style={{ color: COLORS.text }}
      >
        {lines.map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
    );
  }

  return (
    <p
      className="mt-1 whitespace-pre-line text-sm leading-relaxed"
      style={{ color: COLORS.text }}
    >
      {text}
    </p>
  );
}

export function ResumeDocument({ resume }: { resume: IResume }) {
  const { personalInfo, summary, skills, workExperience, projects, education, certifications } =
    resume;

  const hasPersonalInfo = personalInfo && (personalInfo.fullname || personalInfo.email);
  const contactLine = [
    personalInfo?.email,
    personalInfo?.mobile,
    personalInfo?.location,
    personalInfo?.linkedIn,
    personalInfo?.github,
    personalInfo?.portfolio,
  ]
    .filter(Boolean)
    .join("  •  ");

  return (
    <div
      className="mx-auto px-12 py-14"
      style={{
        fontFamily: "Georgia, 'Times New Roman', serif",
        width: "210mm",
        minHeight: "297mm",
        backgroundColor: COLORS.background,
        color: COLORS.text,
      }}
    >
      {/* Header */}
      {hasPersonalInfo && (
        <div
          className="mb-6 border-b pb-4 text-center"
          style={{ borderColor: COLORS.border }}
        >
          <h1 className="text-3xl font-bold tracking-tight">
            {personalInfo.fullname || "Your Name"}
          </h1>
          {contactLine && (
            <p className="mt-2 text-xs" style={{ color: COLORS.textMuted }}>
              {contactLine}
            </p>
          )}
        </div>
      )}

      {/* Summary */}
      {summary && (
        <Section title="Summary">
          <p className="text-sm leading-relaxed" style={{ color: COLORS.text }}>
            {summary}
          </p>
        </Section>
      )}

      {/* Skills */}
      {skills && skills.length > 0 && (
        <Section title="Skills">
          <div className="space-y-1.5">
            {skills
              .filter((cat) => cat.items && cat.items.length > 0)
              .map((cat) => (
                <p key={cat.category} className="text-sm leading-relaxed">
                  <span className="font-semibold" style={{ color: COLORS.text }}>
                    {cat.category}:
                  </span>{" "}
                  <span style={{ color: COLORS.text }}>{cat.items.join(", ")}</span>
                </p>
              ))}
          </div>
        </Section>
      )}

      {/* Experience */}
      {workExperience && workExperience.length > 0 && (
        <Section title="Experience">
          <div className="space-y-4">
            {workExperience.map((exp, i) => (
              <div key={i}>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold">{exp.position}</span>
                  <span className="text-xs" style={{ color: COLORS.textFaint }}>
                    {exp.startDate}
                    {exp.endDate ? ` — ${exp.endDate}` : " — Present"}
                  </span>
                </div>
                <p className="text-sm italic" style={{ color: COLORS.textMuted }}>
                  {exp.company}
                </p>
                {exp.description && <DescriptionText text={exp.description} />}
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Projects */}
      {projects && projects.length > 0 && (
        <Section title="Projects">
          <div className="space-y-4">
            {projects.map((proj, i) => (
              <div key={i}>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold">{proj.projectname}</span>
                  {(proj.githubUrl || proj.liveUrl) && (
                    <span className="text-xs" style={{ color: COLORS.textFaint }}>
                      {[proj.githubUrl, proj.liveUrl].filter(Boolean).join("  •  ")}
                    </span>
                  )}
                </div>
                {proj.techStack && proj.techStack.length > 0 && (
                  <p className="text-xs" style={{ color: COLORS.textMuted }}>
                    {proj.techStack.join(", ")}
                  </p>
                )}
                {proj.description && <DescriptionText text={proj.description} />}
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Education */}
      {education && education.length > 0 && (
        <Section title="Education">
          <div className="space-y-2">
            {education.map((edu, i) => (
              <div key={i} className="flex items-baseline justify-between">
                <div>
                  <span className="text-sm font-semibold">{edu.institutename}</span>
                  <span className="text-sm" style={{ color: COLORS.textMuted }}>
                    {" "}
                    — {edu.degree}
                  </span>
                </div>
                <span className="text-xs" style={{ color: COLORS.textFaint }}>
                  {edu.startDate}
                  {edu.endDate ? ` — ${edu.endDate}` : ""}
                </span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Achievements & Certifications */}
      {certifications && certifications.length > 0 && (
        <Section title="Achievements & Certifications">
          <ul className="list-disc space-y-1 pl-5 text-sm" style={{ color: COLORS.text }}>
            {certifications.map((cert, i) => (
              <li key={i}>{cert}</li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}