"use client";

import { useCallback, type FormEvent } from "react";
import { useShallow } from "zustand/react/shallow";
import {
  tripInputSchema,
  type TripFormDraft,
  type TripInput,
} from "@/lib/schemas/trip-input";
import { formatZodFieldErrors } from "@/lib/utils/validation";
import { useTripPlannerStore } from "@/stores/trip-planner-store";

function parseDraftNumber(value: number | string): number | undefined {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }
  const trimmed = value.trim();
  if (trimmed === "") return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function buildTripInputCandidate(draft: TripFormDraft): unknown {
  const common = {
    origin: draft.origin,
    destination: draft.destination,
    budget: parseDraftNumber(draft.budget),
    currency: draft.currency,
    travellerCount: parseDraftNumber(draft.travellerCount),
    interests: draft.interests,
    travelPace: draft.travelPace,
    accommodationPreference: draft.accommodationPreference,
    additionalNotes: draft.additionalNotes,
  };

  if (draft.dateMode === "dates") {
    return {
      dateMode: "dates" as const,
      startDate: draft.startDate,
      endDate: draft.endDate,
      ...common,
    };
  }

  return {
    dateMode: "duration" as const,
    durationDays: parseDraftNumber(draft.durationDays),
    startDate: draft.startDate,
    ...common,
  };
}

const FIELD_FOCUS_ORDER = [
  "origin",
  "destination",
  "startDate",
  "endDate",
  "durationDays",
  "budget",
  "travellerCount",
  "interests",
  "travelPace",
  "accommodationPreference",
  "additionalNotes",
] as const;

function focusFirstInvalidField(fieldErrors: Record<string, string[]>) {
  if (typeof document === "undefined") return;

  const firstKey =
    FIELD_FOCUS_ORDER.find((key) => Boolean(fieldErrors[key]?.length)) ??
    Object.keys(fieldErrors)[0];
  if (!firstKey) return;

  const target =
    document.getElementById(`trip-field-${firstKey}`) ??
    document.querySelector<HTMLElement>(`[data-field="${firstKey}"]`);

  if (target) {
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    if (typeof target.focus === "function") {
      target.focus({ preventScroll: true });
    }
  }
}

export interface UseTripFormOptions {
  onValidSubmit?: (validatedTrip: TripInput) => void | Promise<void>;
}

export function useTripForm(options: UseTripFormOptions = {}) {
  const { onValidSubmit } = options;

  const { status, fieldErrors } = useTripPlannerStore(
    useShallow((state) => ({
      status: state.status,
      fieldErrors: state.fieldErrors,
    })),
  );

  const setFieldErrors = useTripPlannerStore((state) => state.setFieldErrors);
  const clearFieldErrors = useTripPlannerStore(
    (state) => state.clearFieldErrors,
  );

  const errorCount = Object.keys(fieldErrors).length;
  const isSubmitting = status === "submitting";

  const handleSubmit = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const currentState = useTripPlannerStore.getState();
      if (currentState.status === "submitting") {
        return;
      }

      const candidate = buildTripInputCandidate(currentState.formDraft);
      const parsed = tripInputSchema.safeParse(candidate);

      if (!parsed.success) {
        const errors = formatZodFieldErrors(parsed.error);
        setFieldErrors(errors);
        focusFirstInvalidField(errors);
        return;
      }

      clearFieldErrors();
      await onValidSubmit?.(parsed.data);
    },
    [clearFieldErrors, onValidSubmit, setFieldErrors],
  );

  return {
    handleSubmit,
    isSubmitting,
    errorCount,
    hasErrors: errorCount > 0,
  };
}

