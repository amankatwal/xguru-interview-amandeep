import { describe, expect, it } from "vitest";
import { tripInputSchema } from "@/lib/schemas/trip-input";
import { TRIP_LIMITS } from "@/lib/utils/constants";
import { validateWithSchema } from "@/lib/utils/validation";

const baseValidDatesTrip = {
  dateMode: "dates" as const,
  startDate: "2028-01-15",
  endDate: "2028-01-18",
  origin: "Delhi, India",
  destination: "Jaipur, India",
  budget: 35000,
  currency: "INR" as const,
  travellerCount: 2,
  interests: ["food", "culture"] as const,
  travelPace: "balanced" as const,
  accommodationPreference: "mid-range" as const,
  additionalNotes: "Prefer walkable heritage areas.",
};

describe("tripInputSchema", () => {
  it("accepts a valid date-based trip and trims optional notes", () => {
    const result = validateWithSchema(tripInputSchema, {
      ...baseValidDatesTrip,
      origin: "  Delhi, India  ",
      additionalNotes: "   ",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.origin).toBe("Delhi, India");
      expect(result.data.additionalNotes).toBeUndefined();
    }
  });

  it("accepts a valid duration-based trip with or without startDate", () => {
    const withoutStart = validateWithSchema(tripInputSchema, {
      dateMode: "duration",
      durationDays: 5,
      origin: "Mumbai, India",
      destination: "Goa, India",
      budget: 45000,
      currency: "INR",
      travellerCount: 3,
      interests: ["nature", "relaxation"],
      travelPace: "relaxed",
      accommodationPreference: "flexible",
    });
    expect(withoutStart.success).toBe(true);

    const withStart = validateWithSchema(tripInputSchema, {
      dateMode: "duration",
      durationDays: 4,
      startDate: "2028-02-10",
      origin: "Mumbai, India",
      destination: "Goa, India",
      budget: 45000,
      currency: "INR",
      travellerCount: 2,
      interests: ["food"],
      travelPace: "balanced",
      accommodationPreference: "budget",
    });
    expect(withStart.success).toBe(true);
  });

  it("rejects missing origin or destination", () => {
    const missingOrigin = validateWithSchema(tripInputSchema, {
      ...baseValidDatesTrip,
      origin: "   ",
    });
    expect(missingOrigin.success).toBe(false);
    if (!missingOrigin.success) {
      expect(missingOrigin.fieldErrors.origin?.length).toBeGreaterThan(0);
    }

    const missingDest = validateWithSchema(tripInputSchema, {
      ...baseValidDatesTrip,
      destination: "",
    });
    expect(missingDest.success).toBe(false);
    if (!missingDest.success) {
      expect(missingDest.fieldErrors.destination?.length).toBeGreaterThan(0);
    }
  });

  it("rejects empty, zero, negative, or non-finite budgets", () => {
    for (const badBudget of [undefined, 0, -500, Number.POSITIVE_INFINITY]) {
      const res = validateWithSchema(tripInputSchema, {
        ...baseValidDatesTrip,
        budget: badBudget,
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.fieldErrors.budget?.length).toBeGreaterThan(0);
      }
    }
  });

  it("rejects invalid traveller counts", () => {
    for (const badCount of [0, -1, 1.5, TRIP_LIMITS.MAX_TRAVELLERS + 1]) {
      const res = validateWithSchema(tripInputSchema, {
        ...baseValidDatesTrip,
        travellerCount: badCount,
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.fieldErrors.travellerCount?.length).toBeGreaterThan(0);
      }
    }
  });

  it("rejects duplicate or unsupported interests", () => {
    const dup = validateWithSchema(tripInputSchema, {
      ...baseValidDatesTrip,
      interests: ["food", "food"],
    });
    expect(dup.success).toBe(false);

    const unsupported = validateWithSchema(tripInputSchema, {
      ...baseValidDatesTrip,
      interests: ["skydiving"],
    });
    expect(unsupported.success).toBe(false);
  });

  it("rejects invalid dates, past start dates, reversed ranges, and excessive duration", () => {
    const invalidDate = validateWithSchema(tripInputSchema, {
      ...baseValidDatesTrip,
      startDate: "2028-02-30",
    });
    expect(invalidDate.success).toBe(false);

    const pastStart = validateWithSchema(tripInputSchema, {
      ...baseValidDatesTrip,
      startDate: "2020-01-10",
      endDate: "2020-01-12",
    });
    expect(pastStart.success).toBe(false);
    if (!pastStart.success) {
      expect(pastStart.fieldErrors.startDate).toContain(
        "Start date cannot be in the past.",
      );
    }

    const endBeforeStart = validateWithSchema(tripInputSchema, {
      ...baseValidDatesTrip,
      startDate: "2028-05-10",
      endDate: "2028-05-05",
    });
    expect(endBeforeStart.success).toBe(false);
    if (!endBeforeStart.success) {
      expect(endBeforeStart.fieldErrors.endDate).toContain(
        "End date must be on or after your start date.",
      );
    }

    const tooLongDates = validateWithSchema(tripInputSchema, {
      ...baseValidDatesTrip,
      startDate: "2028-01-01",
      endDate: "2028-02-15",
    });
    expect(tooLongDates.success).toBe(false);

    const tooLongDuration = validateWithSchema(tripInputSchema, {
      ...baseValidDatesTrip,
      dateMode: "duration",
      durationDays: TRIP_LIMITS.MAX_TRIP_DAYS + 1,
      startDate: undefined,
    });
    expect(tooLongDuration.success).toBe(false);
  });

  it("rejects excessively long additional notes", () => {
    const longNotes = "a".repeat(TRIP_LIMITS.MAX_NOTES_LENGTH + 1);
    const res = validateWithSchema(tripInputSchema, {
      ...baseValidDatesTrip,
      additionalNotes: longNotes,
    });
    expect(res.success).toBe(false);
    if (!res.success) {
      expect(res.fieldErrors.additionalNotes?.length).toBeGreaterThan(0);
    }
  });
});

