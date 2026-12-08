"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ActivityItem } from "@/components/itinerary/activity-item";
import type { NormalisedSource } from "@/lib/schemas/api-response";
import type { DayItinerary } from "@/lib/schemas/itinerary-output";
import { TIME_OF_DAY_VALUES, type TimeOfDay } from "@/lib/utils/constants";
import { formatTripDate } from "@/lib/utils/dates";
import { fadeIn, staggerContainer } from "@/lib/utils/motion";

const TIME_LABELS: Record<TimeOfDay, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
};

interface DayCardProps {
  day: DayItinerary;
  defaultExpanded?: boolean;
  sourceMap: ReadonlyMap<string, NormalisedSource>;
}

export function DayCard({
  day,
  defaultExpanded = false,
  sourceMap,
}: DayCardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const formattedDate = day.date
    ? (formatTripDate(day.date, { includeWeekday: true }) ?? day.date)
    : null;

  const grouped = TIME_OF_DAY_VALUES.map((period) => ({
    period,
    items: day.activities.filter((a) => a.timeOfDay === period),
  })).filter((group) => group.items.length > 0);

  return (
    <article
      id={`day-${day.dayNumber}`}
      className="bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden scroll-mt-6"
    >
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls={`day-${day.dayNumber}-body`}
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 hover:bg-surface-container-low/40 transition-colors cursor-pointer"
      >
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <span
              className={`px-2.5 py-0.5 rounded-full font-body text-xs font-medium ${
                isExpanded
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container text-on-surface"
              }`}
            >
              Day {day.dayNumber}
            </span>
            {formattedDate ? (
              <span className="font-body text-xs text-on-surface-variant tabular-nums">
                {formattedDate}
              </span>
            ) : null}
          </div>

          <h3 className="font-headline text-xl sm:text-2xl font-semibold text-on-surface">
            {day.title}
          </h3>

          <p className="font-body text-xs sm:text-sm text-on-surface-variant">
            {day.summary}
          </p>
        </div>

        <span className="text-on-surface-variant shrink-0">
          {isExpanded ? (
            <ChevronUp className="size-5" aria-hidden="true" />
          ) : (
            <ChevronDown className="size-5" aria-hidden="true" />
          )}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isExpanded ? (
          <motion.div
            id={`day-${day.dayNumber}-body`}
            key={`day-${day.dayNumber}-content`}
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="border-t border-outline-variant p-5 sm:p-6"
          >
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="flex flex-col gap-6"
            >
              {grouped.map((group) => (
                <div key={group.period} className="flex flex-col gap-3">
                  <span className="font-body text-xs font-semibold text-primary uppercase tracking-wider">
                    {TIME_LABELS[group.period]}
                  </span>
                  <div className="flex flex-col gap-3">
                    {group.items.map((activity, idx) => (
                      <ActivityItem
                        key={`${activity.title}-${idx}`}
                        activity={activity}
                        sourceMap={sourceMap}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </article>
  );
}

