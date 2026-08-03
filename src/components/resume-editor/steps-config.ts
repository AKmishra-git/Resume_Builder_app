export const EDITOR_STEPS = [
  { key: "personal-info", label: "Personal Info" },
  { key: "education", label: "Education" },
  { key: "skills", label: "Skills" },
  { key: "projects", label: "Projects" },
  { key: "experience", label: "Experience" },
  { key: "achievements", label: "Achievements" },
  { key: "summary", label: "Summary" },
] as const;
 
export type EditorStepKey = (typeof EDITOR_STEPS)[number]["key"];