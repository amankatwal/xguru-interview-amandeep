"use client";

import { useShallow } from "zustand/react/shallow";
import { FieldError } from "@/components/trip-form/field-error";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  ACCOMMODATION_PREFERENCE_VALUES,
  TRAVEL_PACE_VALUES,
  TRIP_LIMITS,
  type AccommodationPreference,
  type TravelPace,
} from "@/lib/utils/constants";
import { useTripPlannerStore } from "@/stores/trip-planner-store";

const PACE_LABELS: Record<TravelPace, string> = {
  relaxed: "Relaxed",
  balanced: "Balanced",
  packed: "Packed",
};

const ACCOMMODATION_LABELS: Record<AccommodationPreference, string> = {
  budget: "Budget",
  "mid-range": "Mid-range",
  premium: "Premium",
  flexible: "Flexible",
};

export function PreferenceFields() {
  const { travelPace, accommodationPreference, additionalNotes, notesError } =
    useTripPlannerStore(
      useShallow((state) => ({
        travelPace: state.formDraft.travelPace,
        accommodationPreference: state.formDraft.accommodationPreference,
        additionalNotes: state.formDraft.additionalNotes,
        notesError: state.fieldErrors.additionalNotes,
      })),
    );

  const updateFormField = useTripPlannerStore((state) => state.updateFormField);
  const remainingChars =
    TRIP_LIMITS.MAX_NOTES_LENGTH - additionalNotes.length;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="flex flex-col gap-2">
          <span className="font-body text-sm font-medium text-on-surface">
            Travel pace
          </span>
          <div
            role="radiogroup"
            aria-label="Travel pace"
            className="grid grid-cols-3 p-1 rounded bg-surface-container-low border border-outline-variant"
          >
            {TRAVEL_PACE_VALUES.map((pace) => {
              const selected = travelPace === pace;
              return (
                <button
                  key={pace}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => updateFormField("travelPace", pace)}
                  className={`min-h-[38px] py-1.5 px-2 rounded-sm font-body text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    selected
                      ? "bg-surface-container-lowest text-on-surface shadow-xs"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {PACE_LABELS[pace]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-body text-sm font-medium text-on-surface">
            Accommodation
          </span>
          <div
            role="radiogroup"
            aria-label="Accommodation preference"
            className="grid grid-cols-2 sm:grid-cols-4 p-1 rounded bg-surface-container-low border border-outline-variant gap-0.5"
          >
            {ACCOMMODATION_PREFERENCE_VALUES.map((pref) => {
              const selected = accommodationPreference === pref;
              return (
                <button
                  key={pref}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() =>
                    updateFormField("accommodationPreference", pref)
                  }
                  className={`min-h-[38px] py-1.5 px-2 rounded-sm font-body text-xs font-medium transition-colors duration-150 cursor-pointer ${
                    selected
                      ? "bg-surface-container-lowest text-on-surface shadow-xs"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {ACCOMMODATION_LABELS[pref]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label
            htmlFor="trip-field-additionalNotes"
            className="text-sm font-medium text-on-surface"
          >
            Additional notes{" "}
            <span className="text-on-surface-variant font-normal">
              (optional)
            </span>
          </Label>
          <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
            {remainingChars} left
          </span>
        </div>

        <Textarea
          id="trip-field-additionalNotes"
          rows={3}
          maxLength={TRIP_LIMITS.MAX_NOTES_LENGTH}
          value={additionalNotes}
          placeholder="Anything else we should know about your trip?"
          aria-invalid={Boolean(notesError?.length)}
          aria-describedby={
            notesError?.length ? "error-additionalNotes" : undefined
          }
          onChange={(e) => updateFormField("additionalNotes", e.target.value)}
          className="rounded bg-surface-container-lowest border-outline-variant px-3.5 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/70 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary resize-none aria-invalid:border-error aria-invalid:ring-error/20"
        />
        <FieldError id="error-additionalNotes" messages={notesError} />
      </div>
    </div>
  );
}

