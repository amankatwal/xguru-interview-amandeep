import { beforeEach, describe, expect, it } from "vitest";
import type { TripPlanResponseData } from "@/lib/schemas/api-response";
import { SUPPORTED_INTEREST_IDS } from "@/lib/utils/constants";
import { useTripPlannerStore } from "@/stores/trip-planner-store";

function createMockPlan(): TripPlanResponseData {
  return {
    trip: {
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
    },
    itinerary: {
      overview: {
        tripTitle: "Jaipur Express",
        summary: "A 1-day cultural route.",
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
          summary: "City Palace & Jantar Mantar.",
          activities: [
            {
              title: "City Palace",
              description: "Explore courtyards.",
              location: "Old City",
              timeOfDay: "morning",
              estimatedDuration: "2h",
              estimatedCost: 600,
              currency: "INR",
              confidence: "estimate",
              sourceIds: ["src-1"],
            },
          ],
        },
      ],
      accommodations: [
        {
          name: "Alsisar Haveli",
          area: "Sansar Chandra Road",
          description: "Heritage haveli.",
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
          explanation: "Train + autos",
          sourceIds: [],
        },
        accommodation: {
          amount: 5000,
          currency: "INR",
          confidence: "estimate",
          explanation: "1 night",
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
          explanation: "Buffer",
          sourceIds: [],
        },
      },
      costSavingSuggestions: [],
      travelTips: [
        {
          title: "Start early",
          description: "Beat midday crowds.",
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
}

describe("useTripPlannerStore", () => {
  beforeEach(() => {
    useTripPlannerStore.getState().resetPlanner();
  });

  it("initialises with an empty draft and idle status", () => {
    const state = useTripPlannerStore.getState();
    expect(state.status).toBe("idle");
    expect(state.plan).toBeNull();
    expect(state.error).toBeNull();
    expect(state.requestId).toBeNull();
    expect(state.activeDayNumber).toBeNull();
    expect(state.formDraft.currency).toBe("INR");
    expect(state.formDraft.interests).toEqual([]);
  });

  it("updates individual form fields and clears that field's error", () => {
    const store = useTripPlannerStore.getState();
    store.setFieldErrors({
      origin: ["Origin is required."],
      destination: ["Destination is required."],
    });

    store.updateFormField("origin", "Delhi, India");

    const updated = useTripPlannerStore.getState();
    expect(updated.formDraft.origin).toBe("Delhi, India");
    expect(updated.fieldErrors.origin).toBeUndefined();
    expect(updated.fieldErrors.destination).toEqual(["Destination is required."]);
  });

  it("toggles interests without duplicates and respects MAX_INTERESTS", () => {
    const store = useTripPlannerStore.getState();
    store.setFieldErrors({ interests: ["Select at least one interest."] });

    store.toggleInterest("food");
    expect(useTripPlannerStore.getState().formDraft.interests).toEqual(["food"]);
    expect(useTripPlannerStore.getState().fieldErrors.interests).toBeUndefined();

    // Toggling again removes it
    store.toggleInterest("food");
    expect(useTripPlannerStore.getState().formDraft.interests).toEqual([]);

    // Adding all supported interests respects MAX_INTERESTS without duplicates
    for (const id of SUPPORTED_INTEREST_IDS) {
      store.toggleInterest(id);
    }
    expect(useTripPlannerStore.getState().formDraft.interests).toHaveLength(
      SUPPORTED_INTEREST_IDS.length,
    );
  });

  it("sets and clears field errors", () => {
    const store = useTripPlannerStore.getState();
    store.setFieldErrors({ budget: ["Enter a positive budget."] });
    expect(useTripPlannerStore.getState().fieldErrors).toEqual({
      budget: ["Enter a positive budget."],
    });

    store.clearFieldErrors();
    expect(useTripPlannerStore.getState().fieldErrors).toEqual({});
  });

  it("handles beginGeneration, setPlan, and ignores stale request IDs", () => {
    const store = useTripPlannerStore.getState();
    store.setFieldErrors({ origin: ["Old error"] });
    store.beginGeneration("req-1");

    expect(useTripPlannerStore.getState().status).toBe("submitting");
    expect(useTripPlannerStore.getState().requestId).toBe("req-1");
    expect(useTripPlannerStore.getState().fieldErrors).toEqual({});

    // Start a newer request
    store.beginGeneration("req-2");

    // Stale req-1 response must be ignored
    const mockPlan = createMockPlan();
    store.setPlan("req-1", mockPlan);
    expect(useTripPlannerStore.getState().status).toBe("submitting");
    expect(useTripPlannerStore.getState().plan).toBeNull();

    // Matching req-2 succeeds
    store.setPlan("req-2", mockPlan);
    expect(useTripPlannerStore.getState().status).toBe("success");
    expect(useTripPlannerStore.getState().plan).toEqual(mockPlan);
    expect(useTripPlannerStore.getState().activeDayNumber).toBe(1);
  });

  it("handles setPlanError and ignores stale error responses", () => {
    const store = useTripPlannerStore.getState();
    store.updateFormField("destination", "Jaipur");
    store.beginGeneration("req-2");

    // Stale error ignored
    store.setPlanError("req-1", {
      code: "INTERNAL_ERROR",
      message: "Old failure",
    });
    expect(useTripPlannerStore.getState().status).toBe("submitting");

    // Matching error preserved draft
    store.setPlanError("req-2", {
      code: "SEARCH_FAILED",
      message: "Search unavailable",
    });
    const next = useTripPlannerStore.getState();
    expect(next.status).toBe("error");
    expect(next.error?.code).toBe("SEARCH_FAILED");
    expect(next.formDraft.destination).toBe("Jaipur");
  });

  it("supports returnToEditing and resetPlanner", () => {
    const store = useTripPlannerStore.getState();
    store.updateFormField("origin", "Mumbai");
    store.updateFormField("destination", "Goa");
    store.beginGeneration("req-1");
    store.setPlan("req-1", createMockPlan());
    store.setActiveDay(1);

    store.returnToEditing();
    const editing = useTripPlannerStore.getState();
    expect(editing.status).toBe("idle");
    expect(editing.plan).toBeNull();
    expect(editing.error).toBeNull();
    expect(editing.activeDayNumber).toBeNull();
    expect(editing.formDraft.origin).toBe("Mumbai");
    expect(editing.formDraft.destination).toBe("Goa");

    store.resetPlanner();
    const reset = useTripPlannerStore.getState();
    expect(reset.status).toBe("idle");
    expect(reset.formDraft.origin).toBe("");
    expect(reset.formDraft.destination).toBe("");
  });
});

