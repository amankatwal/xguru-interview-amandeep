import { create } from "zustand";
import type { TripPlanResponseData } from "@/lib/schemas/api-response";
import {
  createInitialTripFormDraft,
  type TripFormDraft,
} from "@/lib/schemas/trip-input";
import { TRIP_LIMITS, type InterestId } from "@/lib/utils/constants";
import type { AppErrorPayload, FieldErrors } from "@/lib/utils/errors";

export type PlannerStatus = "idle" | "submitting" | "success" | "error";

export interface TripPlannerState {
  formDraft: TripFormDraft;
  fieldErrors: FieldErrors;
  status: PlannerStatus;
  plan: TripPlanResponseData | null;
  error: AppErrorPayload | null;
  activeDayNumber: number | null;
  requestId: string | null;
}

export interface TripPlannerActions {
  updateFormField: <K extends keyof TripFormDraft>(
    field: K,
    value: TripFormDraft[K],
  ) => void;
  toggleInterest: (interest: InterestId) => void;
  setFieldErrors: (errors: FieldErrors) => void;
  clearFieldErrors: () => void;
  beginGeneration: (requestId: string) => void;
  setPlan: (requestId: string, plan: TripPlanResponseData) => void;
  setPlanError: (requestId: string, error: AppErrorPayload) => void;
  setActiveDay: (dayNumber: number | null) => void;
  returnToEditing: () => void;
  resetPlanner: () => void;
}

export type TripPlannerStore = TripPlannerState & TripPlannerActions;

const createInitialState = (): TripPlannerState => ({
  formDraft: createInitialTripFormDraft(),
  fieldErrors: {},
  status: "idle",
  plan: null,
  error: null,
  activeDayNumber: null,
  requestId: null,
});

function omitFieldErrors(
  current: FieldErrors,
  keysToClear: readonly string[],
): FieldErrors {
  let changed = false;
  const next: FieldErrors = { ...current };
  for (const key of keysToClear) {
    if (key in next) {
      delete next[key];
      changed = true;
    }
  }
  return changed ? next : current;
}

export const useTripPlannerStore = create<TripPlannerStore>()((set) => ({
  ...createInitialState(),

  updateFormField: (field, value) =>
    set((state) => {
      const keysToClear =
        field === "dateMode"
          ? ["dateMode", "startDate", "endDate", "durationDays"]
          : [String(field)];

      return {
        formDraft: {
          ...state.formDraft,
          [field]: value,
        },
        fieldErrors: omitFieldErrors(state.fieldErrors, keysToClear),
      };
    }),

  toggleInterest: (interest) =>
    set((state) => {
      const current = state.formDraft.interests;
      const exists = current.includes(interest);

      if (exists) {
        return {
          formDraft: {
            ...state.formDraft,
            interests: current.filter((item) => item !== interest),
          },
          fieldErrors: omitFieldErrors(state.fieldErrors, ["interests"]),
        };
      }

      if (current.length >= TRIP_LIMITS.MAX_INTERESTS) {
        return state;
      }

      return {
        formDraft: {
          ...state.formDraft,
          interests: [...current, interest],
        },
        fieldErrors: omitFieldErrors(state.fieldErrors, ["interests"]),
      };
    }),

  setFieldErrors: (errors) =>
    set(() => ({
      fieldErrors: { ...errors },
    })),

  clearFieldErrors: () =>
    set((state) =>
      Object.keys(state.fieldErrors).length === 0
        ? state
        : { fieldErrors: {} },
    ),

  beginGeneration: (requestId) =>
    set(() => ({
      status: "submitting",
      requestId,
      error: null,
      fieldErrors: {},
    })),

  setPlan: (requestId, plan) =>
    set((state) => {
      if (state.requestId !== requestId) {
        return state;
      }
      return {
        plan,
        status: "success",
        error: null,
        activeDayNumber: plan.itinerary.days[0]?.dayNumber ?? null,
      };
    }),

  setPlanError: (requestId, error) =>
    set((state) => {
      if (state.requestId !== requestId) {
        return state;
      }
      return {
        error,
        status: "error",
      };
    }),

  setActiveDay: (dayNumber) =>
    set(() => ({
      activeDayNumber: dayNumber,
    })),

  returnToEditing: () =>
    set((state) => ({
      formDraft: state.formDraft,
      status: "idle",
      plan: null,
      error: null,
      activeDayNumber: null,
      requestId: null,
    })),

  resetPlanner: () => set(() => createInitialState()),
}));

