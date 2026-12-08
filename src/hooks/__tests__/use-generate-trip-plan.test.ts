// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGenerateTripPlan } from "@/hooks/use-generate-trip-plan";
import type { TripPlanResponseData } from "@/lib/schemas/api-response";
import type { TripInput } from "@/lib/schemas/trip-input";
import { useTripPlannerStore } from "@/stores/trip-planner-store";

const sampleTrip: TripInput = {
  dateMode: "duration",
  durationDays: 1,
  origin: "Delhi, India",
  destination: "Jaipur, India",
  budget: 20000,
  currency: "INR",
  travellerCount: 2,
  interests: ["culture"],
  travelPace: "balanced",
  accommodationPreference: "mid-range",
};

const samplePlanData: TripPlanResponseData = {
  trip: sampleTrip,
  itinerary: {
    overview: {
      tripTitle: "Jaipur Day Escape",
      summary: "Heritage walk.",
      destination: "Jaipur, India",
      origin: "Delhi, India",
      durationDays: 1,
      travellerCount: 2,
    },
    days: [
      {
        dayNumber: 1,
        date: null,
        title: "Old City",
        summary: "Palaces",
        activities: [
          {
            title: "City Palace",
            description: "Morning visit",
            location: "Old City",
            timeOfDay: "morning",
            estimatedDuration: "2h",
            estimatedCost: 600,
            currency: "INR",
            confidence: "estimate",
            sourceIds: [],
          },
        ],
      },
    ],
    accommodations: [
      {
        name: "Alsisar Haveli",
        area: "Sansar Chandra Road",
        description: "Heritage haveli",
        estimatedPrice: 5000,
        currency: "INR",
        availabilityNote: "Availability not verified.",
        confidence: "estimate",
        sourceIds: [],
      },
    ],
    transportation: {
      recommendedIntercity: {
        mode: "Train",
        description: "Shatabdi Express",
        estimatedDuration: "4h 30m",
        estimatedCost: 3000,
        currency: "INR",
        confidence: "estimate",
        sourceIds: [],
      },
      localOptions: [
        {
          mode: "Auto",
          description: "Local hops",
          estimatedCost: 600,
          currency: "INR",
          confidence: "estimate",
          sourceIds: [],
        },
      ],
      caveats: [],
    },
    budgetEstimates: {
      transportation: {
        amount: 3600,
        currency: "INR",
        confidence: "estimate",
        explanation: "Train",
        sourceIds: [],
      },
      accommodation: {
        amount: 5000,
        currency: "INR",
        confidence: "estimate",
        explanation: "Stay",
        sourceIds: [],
      },
      food: {
        amount: 2000,
        currency: "INR",
        confidence: "estimate",
        explanation: "Meals",
        sourceIds: [],
      },
      activities: {
        amount: 600,
        currency: "INR",
        confidence: "estimate",
        explanation: "Tickets",
        sourceIds: [],
      },
      miscellaneous: {
        amount: 500,
        currency: "INR",
        confidence: "estimate",
        explanation: "Misc",
        sourceIds: [],
      },
    },
    costSavingSuggestions: [],
    travelTips: [
      {
        title: "Start early",
        description: "Beat crowds.",
        category: "Timing",
        confidence: "estimate",
        sourceIds: [],
      },
    ],
  },
  budgetSummary: {
    totalBudget: 20000,
    knownSubtotal: 11700,
    estimatedTotal: 11700,
    remainingOrOverage: 8300,
    overageAmount: 0,
    isComplete: true,
    isOverBudget: false,
    utilizationPercent: 58.5,
    currency: "INR",
    unavailableCategories: [],
    mismatchedCurrencyCategories: [],
  },
  sources: [],
  generatedAt: "2026-12-08T10:00:00.000Z",
};

describe("useGenerateTripPlan", () => {
  beforeEach(() => {
    useTripPlannerStore.getState().resetPlanner();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("submits validated trip and stores success response in Zustand", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ success: true, data: samplePlanData }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const { result } = renderHook(() => useGenerateTripPlan());

    await act(async () => {
      await result.current.generateTripPlan(sampleTrip);
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/trips/plan",
      expect.objectContaining({ method: "POST" }),
    );
    const state = useTripPlannerStore.getState();
    expect(state.status).toBe("success");
    expect(state.plan?.itinerary.overview.tripTitle).toBe("Jaipur Day Escape");
  });

  it("preserves formDraft and sets safe error on API failure or network error", async () => {
    useTripPlannerStore.getState().updateFormField("destination", "Jaipur");

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          success: false,
          error: {
            code: "SEARCH_PROVIDER_ERROR",
            message: "Search temporarily unavailable.",
          },
        }),
        { status: 502 },
      ),
    );

    const { result } = renderHook(() => useGenerateTripPlan());

    await act(async () => {
      await result.current.generateTripPlan(sampleTrip);
    });

    const afterApiErr = useTripPlannerStore.getState();
    expect(afterApiErr.status).toBe("error");
    expect(afterApiErr.error?.code).toBe("SEARCH_PROVIDER_ERROR");
    expect(afterApiErr.formDraft.destination).toBe("Jaipur");

    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(
      new Error("Network down"),
    );

    await act(async () => {
      await result.current.generateTripPlan(sampleTrip);
    });

    const afterNetErr = useTripPlannerStore.getState();
    expect(afterNetErr.status).toBe("error");
    expect(afterNetErr.error?.message).toContain("Network connection failed");
  });

  it("cancels active generation and returns to editing", () => {
    const { result } = renderHook(() => useGenerateTripPlan());
    useTripPlannerStore.getState().beginGeneration("req-active");

    act(() => {
      result.current.cancelGeneration();
    });

    expect(useTripPlannerStore.getState().status).toBe("idle");
    expect(useTripPlannerStore.getState().requestId).toBeNull();
  });
});

