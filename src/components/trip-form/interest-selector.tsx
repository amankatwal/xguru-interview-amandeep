"use client";

import type { ComponentType } from "react";
import {
  BookOpen,
  Camera,
  Landmark,
  Moon,
  Mountain,
  ShoppingBag,
  Sparkles,
  Trees,
  Users,
  Utensils,
} from "lucide-react";
import { motion } from "motion/react";
import { useShallow } from "zustand/react/shallow";
import { FieldError } from "@/components/trip-form/field-error";
import {
  SUPPORTED_INTERESTS,
  type InterestId,
} from "@/lib/utils/constants";
import { useTripPlannerStore } from "@/stores/trip-planner-store";

const INTEREST_ICONS: Record<InterestId, ComponentType<{ className?: string }>> =
  {
    food: Utensils,
    adventure: Mountain,
    culture: Landmark,
    nature: Trees,
    shopping: ShoppingBag,
    nightlife: Moon,
    relaxation: Sparkles,
    history: BookOpen,
    family: Users,
    photography: Camera,
  };

export function InterestSelector() {
  const { selectedInterests, interestsError } = useTripPlannerStore(
    useShallow((state) => ({
      selectedInterests: state.formDraft.interests,
      interestsError: state.fieldErrors.interests,
    })),
  );

  const toggleInterest = useTripPlannerStore((state) => state.toggleInterest);
  const hasError = Boolean(interestsError?.length);

  return (
    <div className="flex flex-col gap-2.5" data-field="interests">
      <div className="flex flex-col gap-1">
        <span className="font-body text-sm font-medium text-on-surface">
          Select your interests <span className="text-error">*</span>
        </span>
        <p className="font-body text-xs text-on-surface-variant">
          Select everything that excites you for this trip.
        </p>
      </div>

      <div
        id="trip-field-interests"
        tabIndex={-1}
        className={`flex flex-wrap gap-2.5 pt-1 rounded-md transition-colors ${
          hasError ? "p-3 border border-error bg-error-container/20" : ""
        }`}
      >
        {SUPPORTED_INTERESTS.map(({ id, label }) => {
          const isSelected = selectedInterests.includes(id);
          const Icon = INTEREST_ICONS[id];

          return (
            <motion.button
              key={id}
              type="button"
              aria-pressed={isSelected}
              whileTap={{ scale: 0.97 }}
              whileHover={{ scale: 1.015 }}
              transition={{ duration: 0.12 }}
              onClick={() => toggleInterest(id)}
              className={`inline-flex items-center gap-2 min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-full border text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 ${
                isSelected
                  ? "bg-primary text-on-primary border-primary shadow-xs"
                  : "bg-surface-container-lowest text-on-surface border-outline-variant hover:border-primary/60 hover:bg-surface-container-low"
              }`}
            >
              <Icon
                className={`size-4 shrink-0 ${
                  isSelected ? "text-on-primary" : "text-on-surface-variant"
                }`}
                aria-hidden="true"
              />
              <span>{label}</span>
            </motion.button>
          );
        })}
      </div>

      <FieldError id="error-interests" messages={interestsError} />
    </div>
  );
}

