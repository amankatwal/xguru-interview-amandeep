import { describe, expect, it } from "vitest";
import { tripPlanApiResponseSchema } from "@/lib/schemas/api-response";
import { validateWithSchema } from "@/lib/utils/validation";

describe("tripPlanApiResponseSchema", () => {
  it("validates a structured error response", () => {
    const res = validateWithSchema(tripPlanApiResponseSchema, {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Please check the highlighted trip details.",
        fieldErrors: {
          destination: ["Enter a destination."],
        },
      },
    });
    expect(res.success).toBe(true);
  });

  it("validates a complete success response", () => {
    const res = validateWithSchema(tripPlanApiResponseSchema, {
      success: true,
      data: {
        trip: {
          dateMode: "duration",
          durationDays: 1,
          origin: "Delhi, India",
          destination: "Agra, India",
          budget: 10000,
          currency: "INR",
          travellerCount: 2,
          interests: ["history"],
          travelPace: "balanced",
          accommodationPreference: "flexible",
        },
        itinerary: {
          overview: {
            tripTitle: "Agra Day Trip",
            summary: "A focused 1-day heritage trip.",
            destination: "Agra, India",
            origin: "Delhi, India",
            durationDays: 1,
            travellerCount: 2,
          },
          days: [
            {
              dayNumber: 1,
              date: null,
              title: "Taj Mahal & Agra Fort",
              summary: "Morning Taj Mahal and afternoon Agra Fort.",
              activities: [
                {
                  title: "Taj Mahal",
                  description: "Early morning entry.",
                  location: "Dharmapuri, Agra",
                  timeOfDay: "morning",
                  estimatedDuration: "2.5 hours",
                  estimatedCost: 500,
                  currency: "INR",
                  confidence: "estimate",
                  sourceIds: ["src-1"],
                },
              ],
            },
          ],
          accommodations: [
            {
              name: null,
              area: "Taj East Gate",
              description: "Walkable area near the east entrance.",
              estimatedPrice: null,
              currency: "INR",
              availabilityNote: "Availability not verified.",
              confidence: "not_verified",
              sourceIds: [],
            },
          ],
          transportation: {
            recommendedIntercity: {
              mode: "Gatimaan Express",
              description: "Fast morning train from Hazrat Nizamuddin.",
              estimatedDuration: "1h 40m",
              estimatedCost: 3000,
              currency: "INR",
              confidence: "estimate",
              sourceIds: ["src-1"],
            },
            localOptions: [
              {
                mode: "Electric shuttle / Auto",
                description: "Local transit around Taj East Gate.",
                estimatedCost: 400,
                currency: "INR",
                confidence: "estimate",
                sourceIds: [],
              },
            ],
            caveats: ["Taj Mahal is closed on Fridays."],
          },
          budgetEstimates: {
            transportation: {
              amount: 3400,
              currency: "INR",
              confidence: "estimate",
              explanation: "Train and local transit.",
              sourceIds: ["src-1"],
            },
            accommodation: {
              amount: null,
              currency: "INR",
              confidence: "not_verified",
              explanation: "Day trip — overnight stay not required.",
              sourceIds: [],
            },
            food: {
              amount: 1600,
              currency: "INR",
              confidence: "estimate",
              explanation: "Meals for 2 travellers.",
              sourceIds: [],
            },
            activities: {
              amount: 1000,
              currency: "INR",
              confidence: "estimate",
              explanation: "Monument tickets.",
              sourceIds: ["src-1"],
            },
            miscellaneous: {
              amount: 500,
              currency: "INR",
              confidence: "estimate",
              explanation: "Water and lockers.",
              sourceIds: [],
            },
          },
          costSavingSuggestions: [],
          travelTips: [
            {
              title: "Friday closure",
              description: "Plan outside Fridays when the Taj Mahal is closed.",
              category: "Planning",
              confidence: "checked",
              sourceIds: ["src-1"],
            },
          ],
        },
        budgetSummary: {
          totalBudget: 10000,
          knownSubtotal: 6500,
          estimatedTotal: null,
          remainingOrOverage: null,
          overageAmount: 0,
          isComplete: false,
          isOverBudget: false,
          utilizationPercent: null,
          currency: "INR",
          unavailableCategories: ["accommodation"],
          mismatchedCurrencyCategories: [],
        },
        sources: [
          {
            id: "src-1",
            title: "UP Tourism — Agra",
            url: "https://uptourism.gov.in/en/page/agra",
            domain: "uptourism.gov.in",
            excerpt: "Taj Mahal is closed on Fridays.",
            retrievedAt: "2026-12-08T10:00:00.000Z",
          },
        ],
        generatedAt: "2026-12-08T10:00:00.000Z",
      },
    });
    expect(res.success).toBe(true);
  });

  it("rejects invalid response envelopes", () => {
    const invalid = validateWithSchema(tripPlanApiResponseSchema, {
      success: true,
      error: { code: "INTERNAL_ERROR", message: "Mismatch" },
    });
    expect(invalid.success).toBe(false);
  });
});

