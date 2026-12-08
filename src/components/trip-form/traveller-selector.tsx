"use client";

import { Minus, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useShallow } from "zustand/react/shallow";
import { FieldError } from "@/components/trip-form/field-error";
import { TRIP_LIMITS } from "@/lib/utils/constants";
import { useTripPlannerStore } from "@/stores/trip-planner-store";

export function TravellerSelector() {
  const { travellerCount, travellerError } = useTripPlannerStore(
    useShallow((state) => ({
      travellerCount: state.formDraft.travellerCount,
      travellerError: state.fieldErrors.travellerCount,
    })),
  );

  const updateFormField = useTripPlannerStore((state) => state.updateFormField);

  const numericCount =
    typeof travellerCount === "number"
      ? travellerCount
      : Number(travellerCount) || TRIP_LIMITS.MIN_TRAVELLERS;

  const canDecrease = numericCount > TRIP_LIMITS.MIN_TRAVELLERS;
  const canIncrease = numericCount < TRIP_LIMITS.MAX_TRAVELLERS;

  return (
    <div className="flex flex-col gap-1.5" data-field="travellerCount">
      <span className="font-body text-sm font-medium text-on-surface">
        Travellers <span className="text-error">*</span>
      </span>

      <div
        id="trip-field-travellerCount"
        tabIndex={-1}
        className={`flex items-center justify-between rounded border bg-surface-container-lowest px-2 py-1 ${
          travellerError?.length ? "border-error" : "border-outline-variant"
        }`}
      >
        <button
          type="button"
          aria-label="Decrease travellers"
          disabled={!canDecrease}
          onClick={() =>
            updateFormField(
              "travellerCount",
              Math.max(TRIP_LIMITS.MIN_TRAVELLERS, numericCount - 1),
            )
          }
          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] sm:min-w-[38px] sm:min-h-[38px] rounded bg-surface-container-low text-on-surface hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer"
        >
          <Minus className="size-4" aria-hidden="true" />
        </button>

        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={numericCount}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.12 }}
            className="font-body text-sm font-semibold text-on-surface tabular-nums select-none"
          >
            {numericCount} {numericCount === 1 ? "traveller" : "travellers"}
          </motion.span>
        </AnimatePresence>

        <button
          type="button"
          aria-label="Increase travellers"
          disabled={!canIncrease}
          onClick={() =>
            updateFormField(
              "travellerCount",
              Math.min(TRIP_LIMITS.MAX_TRAVELLERS, numericCount + 1),
            )
          }
          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] sm:min-w-[38px] sm:min-h-[38px] rounded bg-surface-container-low text-on-surface hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-150 cursor-pointer"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>

      <FieldError id="error-travellerCount" messages={travellerError} />
    </div>
  );
}

