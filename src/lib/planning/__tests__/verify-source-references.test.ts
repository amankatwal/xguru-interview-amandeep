import { describe, expect, it } from "vitest";
import { verifySourceReferences } from "@/lib/planning/verify-source-references";
import type { NormalisedSource } from "@/lib/schemas/api-response";
import type { ItineraryOutput } from "@/lib/schemas/itinerary-output";

const mockSources: NormalisedSource[] = [
  {
    id: "source-1",
    title: "Rajasthan Tourism",
    url: "https://tourism.rajasthan.gov.in",
    domain: "tourism.rajasthan.gov.in",
    excerpt: "Amber Fort opens at 8 AM.",
    retrievedAt: "2026-12-08T10:00:00.000Z",
  },
];

function createItineraryWithMixedSources(): ItineraryOutput {
  return {
    overview: {
      tripTitle: "Jaipur Trip",
      summary: "Summary",
      destination: "Jaipur",
      origin: "Delhi",
      durationDays: 1,
      travellerCount: 2,
    },
    days: [
      {
        dayNumber: 1,
        date: null,
        title: "Day 1",
        summary: "Day summary",
        activities: [
          {
            title: "Amber Fort",
            description: "Valid checked claim",
            location: "Amer",
            timeOfDay: "morning",
            estimatedDuration: "2h",
            estimatedCost: 200,
            currency: "INR",
            confidence: "checked",
            sourceIds: ["source-1", "source-1", "invented-99"],
          },
          {
            title: "Local Bazaar",
            description: "Checked claim with only unknown ID",
            location: "Johari Bazaar",
            timeOfDay: "afternoon",
            estimatedDuration: "2h",
            estimatedCost: null,
            currency: "INR",
            confidence: "checked",
            sourceIds: ["fake-source"],
          },
        ],
      },
    ],
    accommodations: [
      {
        name: "Haveli",
        area: "Old City",
        description: "Estimate without sources",
        estimatedPrice: 4000,
        currency: "INR",
        availabilityNote: "Check directly",
        confidence: "estimate",
        sourceIds: ["bad-id"],
      },
    ],
    transportation: {
      recommendedIntercity: {
        mode: "Train",
        description: "Train",
        estimatedDuration: "4h",
        estimatedCost: 2000,
        currency: "INR",
        confidence: "checked",
        sourceIds: ["unknown"],
      },
      localOptions: [
        {
          mode: "Auto",
          description: "Auto",
          estimatedCost: 500,
          currency: "INR",
          confidence: "estimate",
          sourceIds: [],
        },
      ],
      caveats: [],
    },
    budgetEstimates: {
      transportation: {
        amount: 2500,
        currency: "INR",
        confidence: "estimate",
        explanation: "Transport",
        sourceIds: [],
      },
      accommodation: {
        amount: 4000,
        currency: "INR",
        confidence: "estimate",
        explanation: "Stay",
        sourceIds: [],
      },
      food: {
        amount: 1500,
        currency: "INR",
        confidence: "estimate",
        explanation: "Food",
        sourceIds: [],
      },
      activities: {
        amount: 200,
        currency: "INR",
        confidence: "checked",
        explanation: "Tickets",
        sourceIds: ["source-1"],
      },
      miscellaneous: {
        amount: 500,
        currency: "INR",
        confidence: "estimate",
        explanation: "Misc",
        sourceIds: [],
      },
    },
    costSavingSuggestions: [
      {
        title: "Tip",
        description: "Save",
        estimatedSavings: 200,
        currency: "INR",
        sourceIds: ["bad-id", "source-1"],
      },
    ],
    travelTips: [
      {
        title: "Carry water",
        description: "Stay hydrated",
        category: "Health",
        confidence: "checked",
        sourceIds: [],
      },
    ],
  };
}

describe("verifySourceReferences", () => {
  it("strips unknown/duplicate sourceIds and downgrades unbacked checked items to not_verified", () => {
    const verified = verifySourceReferences(
      createItineraryWithMixedSources(),
      mockSources,
    );

    const validAct = verified.days[0]?.activities[0];
    expect(validAct?.sourceIds).toEqual(["source-1"]);
    expect(validAct?.confidence).toBe("checked");

    const unbackedAct = verified.days[0]?.activities[1];
    expect(unbackedAct?.sourceIds).toEqual([]);
    expect(unbackedAct?.confidence).toBe("not_verified");

    expect(verified.accommodations[0]?.confidence).toBe("estimate");
    expect(verified.accommodations[0]?.sourceIds).toEqual([]);

    expect(verified.transportation.recommendedIntercity.confidence).toBe(
      "not_verified",
    );
    expect(verified.costSavingSuggestions[0]?.sourceIds).toEqual(["source-1"]);
    expect(verified.travelTips[0]?.confidence).toBe("not_verified");
  });
});

