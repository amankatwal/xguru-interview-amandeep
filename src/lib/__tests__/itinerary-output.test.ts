import { describe, expect, it } from "vitest";
import { itineraryOutputSchema } from "@/lib/schemas/itinerary-output";
import { validateWithSchema } from "@/lib/utils/validation";

function createValidItinerary() {
  return {
    overview: {
      tripTitle: "Jaipur Heritage & Cuisine Escape",
      summary: "A balanced 2-day exploration of Jaipur forts and local food.",
      destination: "Jaipur, India",
      origin: "Delhi, India",
      durationDays: 2,
      travellerCount: 2,
    },
    days: [
      {
        dayNumber: 1,
        date: "2028-01-15",
        title: "Old City & Palaces",
        summary: "Explore City Palace and Jantar Mantar.",
        activities: [
          {
            title: "City Palace Visit",
            description: "Walk through Mubarak Mahal and courtyards.",
            location: "Jaleb Chowk, Old City",
            timeOfDay: "morning" as const,
            estimatedDuration: "2 hours",
            estimatedCost: 600,
            currency: "INR" as const,
            confidence: "estimate" as const,
            sourceIds: ["src-1"],
          },
        ],
      },
      {
        dayNumber: 2,
        date: "2028-01-16",
        title: "Amber Fort & Stepwells",
        summary: "Morning visit to Amber Fort.",
        activities: [
          {
            title: "Amber Fort",
            description: "Arrive early at 8:00 AM.",
            location: "Amer",
            timeOfDay: "morning" as const,
            estimatedDuration: "2.5 hours",
            estimatedCost: null,
            currency: "INR" as const,
            confidence: "not_verified" as const,
            sourceIds: [],
          },
        ],
      },
    ],
    accommodations: [
      {
        name: "Alsisar Haveli",
        area: "Sansar Chandra Road",
        description: "Restored heritage stay near the Old City.",
        estimatedPrice: 5600,
        currency: "INR" as const,
        availabilityNote: "Availability not verified; check directly.",
        confidence: "estimate" as const,
        sourceIds: ["src-2"],
      },
    ],
    transportation: {
      recommendedIntercity: {
        mode: "Train (Shatabdi Express)",
        description: "Direct morning train from New Delhi to Jaipur.",
        estimatedDuration: "4h 35m",
        estimatedCost: 3600,
        currency: "INR" as const,
        confidence: "checked" as const,
        sourceIds: ["src-3"],
      },
      localOptions: [
        {
          mode: "Auto-rickshaw & Metro",
          description: "Convenient for Old City hops.",
          estimatedCost: 1200,
          currency: "INR" as const,
          confidence: "estimate" as const,
          sourceIds: [],
        },
      ],
      caveats: ["Book train tickets in advance on IRCTC."],
    },
    budgetEstimates: {
      transportation: {
        amount: 4800,
        currency: "INR" as const,
        confidence: "estimate" as const,
        explanation: "Round-trip train plus local autos.",
        sourceIds: ["src-3"],
      },
      accommodation: {
        amount: 5600,
        currency: "INR" as const,
        confidence: "estimate" as const,
        explanation: "One night mid-range haveli.",
        sourceIds: ["src-2"],
      },
      food: {
        amount: 3000,
        currency: "INR" as const,
        confidence: "estimate" as const,
        explanation: "Local restaurants and cafes.",
        sourceIds: [],
      },
      activities: {
        amount: null,
        currency: "INR" as const,
        confidence: "not_verified" as const,
        explanation: "Composite monument pass pricing not confirmed.",
        sourceIds: [],
      },
      miscellaneous: {
        amount: 1000,
        currency: "INR" as const,
        confidence: "estimate" as const,
        explanation: "Water and small incidentals.",
        sourceIds: [],
      },
    },
    costSavingSuggestions: [
      {
        title: "Use Jaipur Metro for Old City transit",
        description: "Reduces cab spend between Badi Chaupar and Sindhi Camp.",
        estimatedSavings: 500,
        currency: "INR" as const,
        sourceIds: [],
      },
    ],
    travelTips: [
      {
        title: "January mornings are crisp",
        description: "Carry a light jacket for early fort visits.",
        category: "Weather",
        confidence: "checked" as const,
        sourceIds: ["src-1"],
      },
    ],
  };
}

describe("itineraryOutputSchema", () => {
  it("accepts a valid structured itinerary including null costs", () => {
    const res = validateWithSchema(itineraryOutputSchema, createValidItinerary());
    expect(res.success).toBe(true);
  });

  it("rejects non-sequential or mismatched day numbers", () => {
    const bad = createValidItinerary();
    bad.days[1].dayNumber = 3;
    const res = validateWithSchema(itineraryOutputSchema, bad);
    expect(res.success).toBe(false);
  });

  it("rejects invalid confidence values", () => {
    const bad = createValidItinerary();
    // @ts-expect-error testing invalid runtime confidence value
    bad.days[0].activities[0].confidence = "confirmed";
    const res = validateWithSchema(itineraryOutputSchema, bad);
    expect(res.success).toBe(false);
  });

  it("rejects negative costs and invalid sourceIds", () => {
    const badCost = createValidItinerary();
    badCost.budgetEstimates.food.amount = -100;
    expect(validateWithSchema(itineraryOutputSchema, badCost).success).toBe(
      false,
    );

    const badSourceIds = createValidItinerary();
    badSourceIds.days[0].activities[0].sourceIds = [""];
    expect(
      validateWithSchema(itineraryOutputSchema, badSourceIds).success,
    ).toBe(false);
  });

  it("rejects missing required fields", () => {
    const bad = createValidItinerary();
    // @ts-expect-error testing missing required field
    delete bad.transportation;
    expect(validateWithSchema(itineraryOutputSchema, bad).success).toBe(false);
  });
});

