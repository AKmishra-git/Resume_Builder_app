"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StepNav } from "../step-nav";
import { useResumeEditorStore } from "@/store/resume-editor-store";

const educationEntrySchema = z.object({
  institutename: z.string().min(1, "Institute name is required"),
  degree: z.string().min(1, "Degree is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional(),
});

const schema = z.object({
  education: z.array(educationEntrySchema).min(1, "Add at least one education entry"),
});

type Values = z.infer<typeof schema>;

const emptyEntry = { institutename: "", degree: "", startDate: "", endDate: "" };

export function EducationStep() {
  const draft = useResumeEditorStore((s) => s.draft);
  const saving = useResumeEditorStore((s) => s.saving);
  const saveStep = useResumeEditorStore((s) => s.saveStep);
  const nextStep = useResumeEditorStore((s) => s.nextStep);
  const prevStep = useResumeEditorStore((s) => s.prevStep);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      education:
        draft?.education && draft.education.length > 0
          ? draft.education.map((e) => ({
              institutename: e.institutename || "",
              degree: e.degree || "",
              startDate: e.startDate || "",
              endDate: e.endDate || "",
            }))
          : [emptyEntry],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "education" });

  async function onSubmit(values: Values) {
    const ok = await saveStep({
      education: values.education.map((e) => ({
        institutename: e.institutename,
        degree: e.degree,
        startDate: e.startDate,
        endDate: e.endDate || "",
      })),
    });
    if (!ok) {
      toast.error("Couldn't save this step. Please try again.");
      return;
    }
    nextStep();
  }

  return (
    <div>
      <h2 className="font-display text-2xl text-ink">Education</h2>
      <p className="mt-1 text-sm text-muted">
        Add your degrees, most recent first.
      </p>

      <div className="mt-6 space-y-4">
        {fields.map((field, index) => (
          <Card key={field.id}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between gap-4">
                <div className="grid flex-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor={`education.${index}.institutename`}>
                      Institute name
                    </Label>
                    <Input
                      id={`education.${index}.institutename`}
                      error={!!errors.education?.[index]?.institutename}
                      {...register(`education.${index}.institutename` as const)}
                    />
                    {errors.education?.[index]?.institutename && (
                      <p className="text-xs text-danger">
                        {errors.education[index]?.institutename?.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor={`education.${index}.degree`}>Degree</Label>
                    <Input
                      id={`education.${index}.degree`}
                      placeholder="B.Tech in Computer Science"
                      error={!!errors.education?.[index]?.degree}
                      {...register(`education.${index}.degree` as const)}
                    />
                    {errors.education?.[index]?.degree && (
                      <p className="text-xs text-danger">
                        {errors.education[index]?.degree?.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`education.${index}.startDate`}>
                      Start date
                    </Label>
                    <Input
                      id={`education.${index}.startDate`}
                      placeholder="Aug 2020"
                      error={!!errors.education?.[index]?.startDate}
                      {...register(`education.${index}.startDate` as const)}
                    />
                    {errors.education?.[index]?.startDate && (
                      <p className="text-xs text-danger">
                        {errors.education[index]?.startDate?.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor={`education.${index}.endDate`}>
                      End date
                    </Label>
                    <Input
                      id={`education.${index}.endDate`}
                      placeholder="May 2024 (or Present)"
                      {...register(`education.${index}.endDate` as const)}
                    />
                  </div>
                </div>

                {fields.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove entry"
                    onClick={() => remove(index)}
                  >
                    <Trash2 className="h-4 w-4 text-danger" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append(emptyEntry)}
        >
          <Plus className="h-3.5 w-3.5" />
          Add education
        </Button>
      </div>

      <StepNav
        showBack
        onBack={prevStep}
        onContinue={handleSubmit(onSubmit)}
        loading={saving}
      />
    </div>
  );
}