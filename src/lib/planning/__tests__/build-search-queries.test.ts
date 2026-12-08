import { describe, expect, it } from "vitest";
import { buildSearchQueries } from "@/lib/planning/build-search-queries";
import type { TripInput } from "@/lib/schemas/trip-input";

describe("buildSearchQueries", () => {
  it("builds 3 targeted queries without leaking additionalNotes", () => {
    const trip: TripInput = {
      dateMode: "dates",
      startDate: "2028-01-15",
      endDate: "2028-01-18",
      origin: "Delhi, India",
      destination: "Jaipur, India",
      budget: 35000,
      currency: "INR",
      travellerCount: 2,
      interests: ["culture", "food"],
      travelPace: "balanced",
      accommodationPreference: "mid-range",
      additionalNotes: "CONFIDENTIAL_DIETARY_NOTE_DO_NOT_SEARCH",
    };

    const queries = buildSearchQueries(trip);
    expect(queries).toHaveLength(3);
    expect(queries[0]?.category).toBe("destination");
    expect(queries[0]?.query).toContain("Jaipur, India");
    expect(queries[0]?.query).toContain("Culture & Heritage");
    expect(queries[1]?.category).toBe("transportation");
    expect(queries[1]?.query).toContain("Delhi, India");
    expect(queries[2]?.category).toBe("accommodation");
    expect(queries[2]?.query).toContain("mid-range");

    for (const q of queries) {
      expect(q.query).not.toContain("CONFIDENTIAL_DIETARY_NOTE_DO_NOT_SEARCH");
    }
  });

  it("supports duration-based trips without startDate", () => {
    const trip: TripInput = {
      dateMode: "duration",
      durationDays: 3,
      origin: "Mumbai",
      destination: "Goa",
      budget: 25000,
      currency: "INR",
      travellerCount: 2,
      interests: ["nature"],
      travelPace: "relaxed",
      accommodationPreference: "flexible",
    };

    const queries = buildSearchQueries(trip);
    expect(queries).toHaveLength(3);
    expect(queries[0]?.query).toContain("Goa");
  });
});

