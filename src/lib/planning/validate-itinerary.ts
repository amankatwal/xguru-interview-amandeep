import type { ItineraryOutput } from "@/lib/schemas/itinerary-output";
import type { TripInput } from "@/lib/schemas/trip-input";
import { TRIP_LIMITS } from "@/lib/utils/constants";
import { isSupportedCurrency } from "@/lib/utils/currency";
import { getTripDateRange, getTripDayCount } from "@/lib/utils/dates";

export type ItineraryConsistencyResult =
  | { valid: true; itinerary: ItineraryOutput }
  | { valid: false; reason: string };

function isValidNullableCost(amount: number | null): boolean {
  return amount === null || (Number.isFinite(amount) && amount >= 0);
}

/**
 * Validates structural & domain consistency between the generated itinerary
 * and the original TripInput, and deterministically normalises canonical
 * trip metadata and calendar dates.
 */
export function validateAndNormaliseItinerary(
  trip: TripInput,
  itinerary: ItineraryOutput,
): ItineraryConsistencyResult {
  const expectedDays =
    trip.dateMode === "dates"
      ? getTripDayCount(trip.startDate, trip.endDate)
      : trip.durationDays;

  if (!expectedDays || expectedDays < 1) {
    return { valid: false, reason: "Invalid trip duration in request." };
  }

  if (itinerary.days.length !== expectedDays) {
    return {
      valid: false,
      reason: `Expected ${expectedDays} days, received ${itinerary.days.length}.`,
    };
  }

  const derivedDates = trip.startDate
    ? getTripDateRange(trip.startDate, expectedDays)
    : null;

  const normalisedDays = [];
  for (let i = 0; i < itinerary.days.length; i++) {
    const day = itinerary.days[i];
    if (day.dayNumber !== i + 1) {
      return {
        valid: false,
        reason: `Day ${i + 1} had non-sequential dayNumber ${day.dayNumber}.`,
      };
    }

    if (
      day.activities.length < 1 ||
      day.activities.length > TRIP_LIMITS.MAX_ACTIVITIES_PER_DAY
    ) {
      return {
        valid: false,
        reason: `Day ${day.dayNumber} has an invalid number of activities.`,
      };
    }

    for (const act of day.activities) {
      if (
        !isValidNullableCost(act.estimatedCost) ||
        !isSupportedCurrency(act.currency)
      ) {
        return {
          valid: false,
          reason: `Activity "${act.title}" has an invalid cost or currency.`,
        };
      }
    }

    normalisedDays.push({
      ...day,
      date: derivedDates ? derivedDates[i] : null,
    });
  }

  for (const stay of itinerary.accommodations) {
    if (
      !isValidNullableCost(stay.estimatedPrice) ||
      !isSupportedCurrency(stay.currency)
    ) {
      return {
        valid: false,
        reason: "Accommodation suggestion has an invalid price or currency.",
      };
    }
  }

  if (
    !isValidNullableCost(
      itinerary.transportation.recommendedIntercity.estimatedCost,
    ) ||
    !isSupportedCurrency(itinerary.transportation.recommendedIntercity.currency)
  ) {
    return {
      valid: false,
      reason: "Intercity transportation has an invalid cost or currency.",
    };
  }

  for (const opt of itinerary.transportation.localOptions) {
    if (!isValidNullableCost(opt.estimatedCost) || !isSupportedCurrency(opt.currency)) {
      return {
        valid: false,
        reason: "Local transportation option has an invalid cost or currency.",
      };
    }
  }

  return {
    valid: true,
    itinerary: {
      ...itinerary,
      overview: {
        ...itinerary.overview,
        origin: trip.origin,
        destination: trip.destination,
        durationDays: expectedDays,
        travellerCount: trip.travellerCount,
      },
      days: normalisedDays,
    },
  };
}

