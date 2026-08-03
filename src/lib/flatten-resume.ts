import type { IResume } from "@/types/resume.types";

export function flattenResumeToText(resume: IResume): string {
  const lines: string[] = [];

  const { personalInfo, summary, skills, workExperience, projects, education, certifications } =
    resume;

  if (personalInfo) {
    lines.push(`Name: ${personalInfo.fullname || ""}`);
    const contact = [
      personalInfo.email,
      personalInfo.mobile,
      personalInfo.location,
      personalInfo.linkedIn,
      personalInfo.github,
      personalInfo.portfolio,
    ]
      .filter(Boolean)
      .join(" | ");
    if (contact) lines.push(`Contact: ${contact}`);
    lines.push("");
  }

  if (summary) {
    lines.push("SUMMARY");
    lines.push(summary);
    lines.push("");
  }

  if (skills && skills.length > 0) {
    lines.push("SKILLS");
    lines.push(skills.join(", "));
    lines.push("");
  }

  if (workExperience && workExperience.length > 0) {
    lines.push("EXPERIENCE");
    for (const exp of workExperience) {
      lines.push(
        `${exp.position} at ${exp.company} (${exp.startDate} — ${exp.endDate || "Present"})`
      );
      if (exp.description) lines.push(exp.description);
      lines.push("");
    }
  }

  if (projects && projects.length > 0) {
    lines.push("PROJECTS");
    for (const proj of projects) {
      lines.push(proj.projectname);
      if (proj.techStack && proj.techStack.length > 0) {
        lines.push(`Tech stack: ${proj.techStack.join(", ")}`);
      }
      if (proj.description) lines.push(proj.description);
      lines.push("");
    }
  }

  if (education && education.length > 0) {
    lines.push("EDUCATION");
    for (const edu of education) {
      lines.push(
        `${edu.institutename} — ${edu.degree} (${edu.startDate} — ${edu.endDate})`
      );
    }
    lines.push("");
  }

  if (certifications && certifications.length > 0) {
    lines.push("ACHIEVEMENTS & CERTIFICATIONS");
    for (const cert of certifications) {
      lines.push(`- ${cert}`);
    }
  }

  return lines.join("\n").trim();
}