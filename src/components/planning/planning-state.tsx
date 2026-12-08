"use client";

import { Compass } from "lucide-react";
import { motion } from "motion/react";
import { useShallow } from "zustand/react/shallow";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDateRange, getTripDayCount } from "@/lib/utils/dates";
import { fadeInUp } from "@/lib/utils/motion";
import { useTripPlannerStore } from "@/stores/trip-planner-store";

interface PlanningStateProps {
  onCancel: () => void;
}

export function PlanningState({ onCancel }: PlanningStateProps) {
  const draft = useTripPlannerStore(
    useShallow((state) => ({
      origin: state.formDraft.origin,
      destination: state.formDraft.destination,
      dateMode: state.formDraft.dateMode,
      startDate: state.formDraft.startDate,
      endDate: state.formDraft.endDate,
      durationDays: state.formDraft.durationDays,
      travellerCount: state.formDraft.travellerCount,
      budget: state.formDraft.budget,
      currency: state.formDraft.currency,
      travelPace: state.formDraft.travelPace,
      accommodationPreference: state.formDraft.accommodationPreference,
    })),
  );

  const dateSummary =
    draft.dateMode === "dates" && draft.startDate && draft.endDate
      ? formatDateRange(draft.startDate, draft.endDate)
      : draft.durationDays
        ? `${draft.durationDays} days`
        : null;

  const dayCount =
    draft.dateMode === "dates" && draft.startDate && draft.endDate
      ? getTripDayCount(draft.startDate, draft.endDate)
      : Number(draft.durationDays) || null;

  const numericBudget = Number(draft.budget);
  const numericTravellers = Number(draft.travellerCount) || 1;

  return (
    <motion.section
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      exit="exit"
      aria-live="polite"
      aria-busy="true"
      className="w-full max-w-2xl mx-auto bg-surface-container-lowest border border-outline-variant rounded-lg p-6 sm:p-10 shadow-sm flex flex-col gap-7"
    >
      {/* Submitted Destination & Compact Trip Summary */}
      <div className="flex flex-col items-center text-center gap-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-body text-xs font-medium">
          <Compass className="size-3.5" aria-hidden="true" />
          Crafting your itinerary
        </span>

        <h1 className="font-headline text-2xl sm:text-4xl font-semibold text-on-surface text-balance">
          Planning your {draft.destination || "trip"} getaway
        </h1>

        <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-on-surface-variant tabular-nums">
          <span>
            {draft.origin || "Origin"} → {draft.destination || "Destination"}
          </span>
          {dateSummary ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{dateSummary}</span>
            </>
          ) : null}
          {dayCount ? (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {dayCount} {dayCount === 1 ? "Day" : "Days"}
              </span>
            </>
          ) : null}
          <span aria-hidden="true">·</span>
          <span>
            {numericTravellers}{" "}
            {numericTravellers === 1 ? "Traveller" : "Travellers"}
          </span>
          {Number.isFinite(numericBudget) && numericBudget > 0 ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{formatCurrency(numericBudget, draft.currency)} budget</span>
            </>
          ) : null}
        </div>
      </div>

      {/* Animated Editorial Route Illustration */}
      <div className="w-full py-6 px-6 rounded-md bg-surface-container-low border border-outline-variant flex items-center justify-center">
        <svg
          width="360"
          height="120"
          viewBox="0 0 360 120"
          fill="none"
          aria-hidden="true"
          className="max-w-full h-auto"
        >
          <path
            d="M24 96H336"
            stroke="#E7E8E3"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M40 96L92 54L138 96"
            stroke="#777E78"
            strokeWidth="1.5"
            strokeLinejoin="round"
            opacity="0.55"
          />
          <path
            d="M112 96L156 64L198 96"
            stroke="#777E78"
            strokeWidth="1.5"
            strokeLinejoin="round"
            opacity="0.4"
          />
          <motion.path
            d="M56 76C106 32 168 32 218 68C252 92 286 78 308 54"
            stroke="#267052"
            strokeWidth="2"
            strokeDasharray="5 5"
            strokeLinecap="round"
            animate={{ opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 2.2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
          />
          <circle
            cx="56"
            cy="76"
            r="5"
            fill="#DCE9DF"
            stroke="#267052"
            strokeWidth="2"
          />
          <motion.g
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 3.2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
          >
            <circle
              cx="218"
              cy="68"
              r="14"
              fill="#FFFFFF"
              stroke="#267052"
              strokeWidth="2"
            />
            <path
              d="M218 59L221.5 68L218 77L214.5 68L218 59Z"
              fill="#267052"
            />
          </motion.g>
          <circle
            cx="308"
            cy="54"
            r="6"
            fill="#E8A45B"
            stroke="#202923"
            strokeWidth="1.5"
          />
        </svg>
      </div>

      {/* Honest Loading Indicator (no fabricated percentages or fake completed steps) */}
      <div className="flex flex-col items-center gap-3 text-center">
        <div
          className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden"
          role="progressbar"
          aria-valuetext="Researching your perfect getaway"
        >
          <motion.div
            className="h-full w-1/3 rounded-full bg-primary"
            animate={{ x: ["-100%", "300%"] }}
            transition={{
              duration: 1.6,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          />
        </div>

        <p className="font-body text-sm font-medium text-on-surface">
          Researching your perfect getaway...
        </p>
        <p className="font-body text-xs text-on-surface-variant max-w-md">
          We are retrieving public travel information and organising a
          day-by-day, budget-aware itinerary.
        </p>
      </div>

      {/* Footer Note & Cancel */}
      <div className="pt-4 border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-on-surface-variant">
        <span className="capitalize">
          Preferences: {draft.travelPace} pace · {draft.accommodationPreference}{" "}
          stays
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCancel}
          className="text-primary hover:text-primary hover:bg-primary-container/40 cursor-pointer"
        >
          Cancel and edit trip
        </Button>
      </div>
    </motion.section>
  );
}

