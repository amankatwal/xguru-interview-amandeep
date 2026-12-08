"use client";

import { Pencil, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import type { ItineraryOutput } from "@/lib/schemas/itinerary-output";
import type { TripInput } from "@/lib/schemas/trip-input";
import { SUPPORTED_INTERESTS, type InterestId } from "@/lib/utils/constants";
import { formatDateRange } from "@/lib/utils/dates";
import { fadeInUp } from "@/lib/utils/motion";

const INTEREST_LABELS = new Map<InterestId, string>(
  SUPPORTED_INTERESTS.map((i) => [i.id, i.label]),
);

interface TripOverviewProps {
  trip: TripInput;
  overview: ItineraryOutput["overview"];
  onEditTrip: () => void;
  onPlanAnother: () => void;
}

export function TripOverview({
  trip,
  overview,
  onEditTrip,
  onPlanAnother,
}: TripOverviewProps) {
  const dateLabel =
    trip.dateMode === "dates"
      ? formatDateRange(trip.startDate, trip.endDate)
      : trip.startDate
        ? `From ${trip.startDate}`
        : "Flexible dates";

  return (
    <motion.section
      id="overview"
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      aria-labelledby="trip-title"
      className="bg-surface-container-lowest border border-outline-variant rounded-lg p-6 sm:p-8 shadow-sm scroll-mt-6"
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-on-surface-variant tabular-nums">
            <span className="font-semibold text-primary">
              {overview.origin} → {overview.destination}
            </span>
            {dateLabel ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{dateLabel}</span>
              </>
            ) : null}
            <span aria-hidden="true">·</span>
            <span>
              {overview.durationDays}{" "}
              {overview.durationDays === 1 ? "Day" : "Days"}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {overview.travellerCount}{" "}
              {overview.travellerCount === 1 ? "Traveller" : "Travellers"}
            </span>
          </div>

          <h1
            id="trip-title"
            className="font-headline text-3xl sm:text-4xl lg:text-[44px] lg:leading-[50px] font-semibold tracking-tight text-on-surface text-balance"
          >
            {overview.tripTitle}
          </h1>

          <p className="font-body text-sm sm:text-base text-on-surface-variant max-w-prose leading-relaxed">
            {overview.summary}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-outline-variant">
          <div className="flex flex-wrap items-center gap-2">
            {trip.interests.map((id) => (
              <span
                key={id}
                className="inline-flex items-center px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-body text-xs font-medium"
              >
                {INTEREST_LABELS.get(id) ?? id}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={onEditTrip}
              className="h-10 px-4 rounded border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low gap-1.5 cursor-pointer"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              <span>Edit Trip</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              onClick={onPlanAnother}
              className="h-10 px-4 rounded text-primary hover:bg-primary-container/50 gap-1.5 cursor-pointer"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>Plan Another Trip</span>
            </Button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

