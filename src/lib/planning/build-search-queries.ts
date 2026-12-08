import type { TripInput } from "@/lib/schemas/trip-input";
import { SUPPORTED_INTERESTS, type InterestId } from "@/lib/utils/constants";
import { formatTripDate } from "@/lib/utils/dates";

export interface SearchQuerySpec {
  category: "destination" | "transportation" | "accommodation";
  query: string;
}

const INTEREST_LABEL_MAP = new Map<InterestId, string>(
  SUPPORTED_INTERESTS.map((item) => [item.id, item.label]),
);

function formatInterestKeywords(interests: readonly InterestId[]): string {
  return interests
    .slice(0, 4)
    .map((id) => INTEREST_LABEL_MAP.get(id) ?? id)
    .join(" ");
}

function getSeasonHint(trip: TripInput): string {
  if (!trip.startDate) return "";
  const formatted = formatTripDate(trip.startDate);
  if (!formatted) return "";
  // Extract month + year (e.g. "Jan 2027") without leaking full personal context
  const parts = formatted.split(" ");
  return parts.length >= 3 ? `${parts[1]} ${parts[2]}` : "";
}

/**
 * Builds 3 bounded, targeted search queries from validated TripInput.
 * Never includes additionalNotes in external search queries.
 */
export function buildSearchQueries(trip: TripInput): SearchQuerySpec[] {
  const interestKeywords = formatInterestKeywords(trip.interests);
  const seasonHint = getSeasonHint(trip);

  const destinationQuery = [
    trip.destination,
    "top attractions things to do",
    interestKeywords,
    seasonHint,
    "official tourism guide",
  ]
    .filter(Boolean)
    .join(" ");

  const transportQuery = [
    "how to reach",
    trip.destination,
    "from",
    trip.origin,
    "train flight bus local transport",
  ].join(" ");

  const accommodationTone =
    trip.accommodationPreference === "flexible"
      ? "best areas neighbourhoods to stay"
      : `best ${trip.accommodationPreference} neighbourhoods areas to stay`;

  const accommodationQuery = [
    trip.destination,
    accommodationTone,
    "hotel price range",
    trip.currency,
  ].join(" ");

  return [
    { category: "destination", query: destinationQuery },
    { category: "transportation", query: transportQuery },
    { category: "accommodation", query: accommodationQuery },
  ];
}

