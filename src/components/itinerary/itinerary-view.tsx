"use client";

import { useMemo } from "react";
import { motion } from "motion/react";
import { BudgetSummarySection } from "@/components/itinerary/budget-summary";
import { DayCard } from "@/components/itinerary/day-card";
import { SourceList } from "@/components/itinerary/source-list";
import { StaySuggestions } from "@/components/itinerary/stay-suggestions";
import { TransportSection } from "@/components/itinerary/transport-section";
import { TravelTips } from "@/components/itinerary/travel-tips";
import { TripOverview } from "@/components/itinerary/trip-overview";
import type {
  NormalisedSource,
  TripPlanResponseData,
} from "@/lib/schemas/api-response";
import { staggerContainer, staggerItem } from "@/lib/utils/motion";
import { useTripPlannerStore } from "@/stores/trip-planner-store";

interface ItineraryViewProps {
  plan: TripPlanResponseData;
  onEditTrip: () => void;
  onPlanAnother: () => void;
}

const SECTION_LINKS = [
  { id: "overview", label: "Overview" },
  { id: "budget", label: "Budget" },
  { id: "itinerary-days", label: "Daily itinerary" },
  { id: "where-to-stay", label: "Where to stay" },
  { id: "getting-there", label: "Transportation" },
  { id: "travel-tips", label: "Travel tips" },
  { id: "sources", label: "Sources" },
] as const;

export function ItineraryView({
  plan,
  onEditTrip,
  onPlanAnother,
}: ItineraryViewProps) {
  const activeDayNumber = useTripPlannerStore((s) => s.activeDayNumber);
  const setActiveDay = useTripPlannerStore((s) => s.setActiveDay);

  const sourceMap = useMemo(() => {
    const map = new Map<string, NormalisedSource>();
    for (const s of plan.sources) {
      map.set(s.id, s);
    }
    return map;
  }, [plan.sources]);

  const { trip, itinerary, budgetSummary, sources, generatedAt } = plan;

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-8"
    >
      {/* A. Trip Overview */}
      <TripOverview
        trip={trip}
        overview={itinerary.overview}
        onEditTrip={onEditTrip}
        onPlanAnother={onPlanAnother}
      />

      {/* B. Budget Summary */}
      <BudgetSummarySection
        budgetSummary={budgetSummary}
        budgetEstimates={itinerary.budgetEstimates}
        costSavingSuggestions={itinerary.costSavingSuggestions}
        travellerCount={itinerary.overview.travellerCount}
        durationDays={itinerary.overview.durationDays}
        sourceMap={sourceMap}
      />

      {/* Mobile Compact Horizontal Jump Nav */}
      <nav
        aria-label="Itinerary sections"
        className="lg:hidden flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
      >
        {SECTION_LINKS.map((link) => (
          <a
            key={link.id}
            href={`#${link.id}`}
            className="inline-flex items-center min-h-[38px] px-3 py-1.5 rounded-full border border-outline-variant bg-surface-container-lowest text-xs font-medium text-on-surface whitespace-nowrap hover:bg-surface-container-low"
          >
            {link.label}
          </a>
        ))}
      </nav>

      {/* Main Two-Column Body: Sticky 3-col Nav + 9-col Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <aside className="hidden lg:flex lg:col-span-3 sticky top-6 flex-col gap-1.5 bg-surface-container-lowest border border-outline-variant rounded-md p-4">
          <span className="font-body text-xs font-medium text-on-surface-variant px-2 pb-1">
            Itinerary jump
          </span>

          {SECTION_LINKS.slice(0, 3).map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className="px-3 py-1.5 rounded text-sm text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
            >
              {link.label}
            </a>
          ))}

          <div className="border-t border-outline-variant my-1" />

          {itinerary.days.map((day) => {
            const isActive = activeDayNumber === day.dayNumber;
            return (
              <a
                key={day.dayNumber}
                href={`#day-${day.dayNumber}`}
                onClick={() => setActiveDay(day.dayNumber)}
                className={`px-3 py-1.5 rounded text-xs font-medium transition-colors truncate ${
                  isActive
                    ? "bg-primary-container text-on-primary-container"
                    : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                }`}
              >
                Day {day.dayNumber} · {day.title}
              </a>
            );
          })}

          <div className="border-t border-outline-variant my-1" />

          {SECTION_LINKS.slice(3).map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              className="px-3 py-1.5 rounded text-sm text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface transition-colors"
            >
              {link.label}
            </a>
          ))}
        </aside>

        <div className="lg:col-span-9 flex flex-col gap-10">
          {/* C. Day-by-Day Itinerary */}
          <motion.section
            id="itinerary-days"
            variants={staggerItem}
            aria-labelledby="itinerary-heading"
            className="flex flex-col gap-5 scroll-mt-6"
          >
            <h2
              id="itinerary-heading"
              className="font-headline text-2xl sm:text-3xl font-semibold text-on-surface"
            >
              Day-by-day itinerary
            </h2>

            <div className="flex flex-col gap-4">
              {itinerary.days.map((day, idx) => (
                <DayCard
                  key={day.dayNumber}
                  day={day}
                  defaultExpanded={idx < 2}
                  sourceMap={sourceMap}
                />
              ))}
            </div>
          </motion.section>

          {/* D. Where to Stay */}
          <motion.div variants={staggerItem}>
            <StaySuggestions
              accommodations={itinerary.accommodations}
              sourceMap={sourceMap}
            />
          </motion.div>

          {/* E. Transportation */}
          <motion.div variants={staggerItem}>
            <TransportSection
              transportation={itinerary.transportation}
              origin={itinerary.overview.origin}
              destination={itinerary.overview.destination}
              sourceMap={sourceMap}
            />
          </motion.div>

          {/* F. Travel Tips */}
          <motion.div variants={staggerItem}>
            <TravelTips tips={itinerary.travelTips} sourceMap={sourceMap} />
          </motion.div>

          {/* G. Sources & Research */}
          <motion.div variants={staggerItem}>
            <SourceList sources={sources} generatedAt={generatedAt} />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

