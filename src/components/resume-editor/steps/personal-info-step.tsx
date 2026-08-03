"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StepNav } from "../step-nav";
import { useResumeEditorStore } from "@/store/resume-editor-store";

const schema = z.object({
  fullname: z.string().min(1, "Full name is required"),
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  mobile: z.string().min(1, "Mobile is required"),
  linkedIn: z.string().optional(),
  github: z.string().optional(),
  location: z.string().optional(),
  portfolio: z.string().optional(),
});

type Values = z.infer<typeof schema>;

export function PersonalInfoStep() {
  const draft = useResumeEditorStore((s) => s.draft);
  const saving = useResumeEditorStore((s) => s.saving);
  const saveStep = useResumeEditorStore((s) => s.saveStep);
  const nextStep = useResumeEditorStore((s) => s.nextStep);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullname: draft?.personalInfo?.fullname || "",
      email: draft?.personalInfo?.email || "",
      mobile: draft?.personalInfo?.mobile || "",
      linkedIn: draft?.personalInfo?.linkedIn || "",
      github: draft?.personalInfo?.github || "",
      location: draft?.personalInfo?.location || "",
      portfolio: draft?.personalInfo?.portfolio || "",
    },
  });

  async function onSubmit(values: Values) {
    const ok = await saveStep({
      personalInfo: {
        fullname: values.fullname,
        email: values.email,
        mobile: values.mobile,
        linkedIn: values.linkedIn || "",
        github: values.github || "",
        location: values.location || "",
        portfolio: values.portfolio || "",
      },
    });
    if (!ok) {
      toast.error("Couldn't save this step. Please try again.");
      return;
    }
    nextStep();
  }

  return (
    <div>
      <h2 className="font-display text-2xl text-ink">Personal Info</h2>
      <p className="mt-1 text-sm text-muted">
        This appears at the top of your resume.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="fullname">Full name</Label>
          <Input id="fullname" error={!!errors.fullname} {...register("fullname")} />
          {errors.fullname && (
            <p className="text-xs text-danger">{errors.fullname.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" error={!!errors.email} {...register("email")} />
          {errors.email && (
            <p className="text-xs text-danger">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="mobile">Mobile</Label>
          <Input id="mobile" error={!!errors.mobile} {...register("mobile")} />
          {errors.mobile && (
            <p className="text-xs text-danger">{errors.mobile.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="location">Location</Label>
          <Input id="location" placeholder="City, Country" {...register("location")} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="portfolio">Portfolio</Label>
          <Input id="portfolio" placeholder="https://..." {...register("portfolio")} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="linkedIn">LinkedIn</Label>
          <Input id="linkedIn" placeholder="https://linkedin.com/in/..." {...register("linkedIn")} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="github">GitHub</Label>
          <Input id="github" placeholder="https://github.com/..." {...register("github")} />
        </div>
      </div>

      <StepNav
        showBack={false}
        onBack={() => {}}
        onContinue={handleSubmit(onSubmit)}
        loading={saving}
      />
    </div>
  );
}