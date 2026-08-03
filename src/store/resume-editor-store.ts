import { create } from "zustand";
import type { IResume } from "@/types/resume.types";
import { resumeApi } from "@/lib/api-client";
import { EDITOR_STEPS } from "@/components/resume-editor/steps-config";

interface ResumeEditorState {
  resumeId: string | null;
  draft: IResume | null;
  loading: boolean;
  saving: boolean;
  loadError: boolean;
  currentStep: number;
  furthestStepReached: number;

  loadResume: (resumeId: string) => Promise<void>;
  updateDraft: (patch: Partial<IResume>) => void;
  saveStep: (patch: Partial<IResume>) => Promise<boolean>;
  goToStep: (index: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  reset: () => void;
}

export const useResumeEditorStore = create<ResumeEditorState>((set, get) => ({
  resumeId: null,
  draft: null,
  loading: true,
  saving: false,
  loadError: false,
  currentStep: 0,
  furthestStepReached: 0,

  loadResume: async (resumeId: string) => {
    set({ loading: true, loadError: false, resumeId });
    try {
      const res = await resumeApi.get(resumeId);
      if (res.success && res.data?.resume) {
        set({ draft: res.data.resume, loading: false });
      } else {
        set({ loadError: true, loading: false });
      }
    } catch {
      set({ loadError: true, loading: false });
    }
  },

  updateDraft: (patch) => {
    const current = get().draft;
    if (!current) return;
    set({ draft: { ...current, ...patch } });
  },

  saveStep: async (patch) => {
    const { resumeId } = get();
    if (!resumeId) return false;

    set({ saving: true });
    try {
      const res = await resumeApi.update(resumeId, patch);
      if (res.success && res.data?.updatedResume) {
        set({ draft: res.data.updatedResume, saving: false });
        return true;
      }
      set({ saving: false });
      return false;
    } catch {
      set({ saving: false });
      return false;
    }
  },

  goToStep: (index) => {
    const clamped = Math.max(0, Math.min(index, EDITOR_STEPS.length - 1));
    if (clamped <= get().furthestStepReached) {
      set({ currentStep: clamped });
    }
  },

  nextStep: () => {
    const next = Math.min(get().currentStep + 1, EDITOR_STEPS.length - 1);
    set({
      currentStep: next,
      furthestStepReached: Math.max(get().furthestStepReached, next),
    });
  },

  prevStep: () => {
    set({ currentStep: Math.max(get().currentStep - 1, 0) });
  },

  reset: () =>
    set({
      resumeId: null,
      draft: null,
      loading: true,
      saving: false,
      loadError: false,
      currentStep: 0,
      furthestStepReached: 0,
    }),
}));