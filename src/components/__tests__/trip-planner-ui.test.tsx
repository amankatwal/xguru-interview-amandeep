// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ItineraryView } from "@/components/itinerary/itinerary-view";
import { PlanningState } from "@/components/planning/planning-state";
import { ErrorState } from "@/components/states/error-state";
import { TripPlannerShell } from "@/components/trip-planner-shell";
import type { TripPlanResponseData } from "@/lib/schemas/api-response";
import { useTripPlannerStore } from "@/stores/trip-planner-store";

function createPlanFixture(
  overrides: Partial<TripPlanResponseData["budgetSummary"]> = {},
  withSources = true,
): TripPlanResponseData {
  return {
    trip: {
      dateMode: "dates",
      startDate: "2028-01-15",
      endDate: "2028-01-16",
      origin: "Delhi, India",
      destination: "Jaipur, India",
      budget: 25000,
      currency: "INR",
      travellerCount: 2,
      interests: ["culture", "food"],
      travelPace: "balanced",
      accommodationPreference: "mid-range",
    },
    itinerary: {
      overview: {
        tripTitle: "Your Jaipur Getaway",
        summary: "A 2-day heritage route through the Pink City.",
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
          summary: "Explore City Palace.",
          activities: [
            {
              title: "City Palace Visit",
              description: "Walk through Mubarak Mahal.",
              location: "Jaleb Chowk",
              timeOfDay: "morning",
              estimatedDuration: "2 hours",
              estimatedCost: 600,
              currency: "INR",
              confidence: withSources ? "checked" : "estimate",
              sourceIds: withSources ? ["source-1"] : [],
            },
          ],
        },
        {
          dayNumber: 2,
          date: "2028-01-16",
          title: "Amber Fort",
          summary: "Morning fort tour.",
          activities: [
            {
              title: "Amber Fort",
              description: "Visit Sheesh Mahal.",
              location: "Amer",
              timeOfDay: "morning",
              estimatedDuration: "2.5 hours",
              estimatedCost: null,
              currency: "INR",
              confidence: "not_verified",
              sourceIds: [],
            },
          ],
        },
      ],
      accommodations: [
        {
          name: "Alsisar Haveli",
          area: "Sansar Chandra Road",
          description: "Restored 1892 mansion.",
          estimatedPrice: 5600,
          currency: "INR",
          availabilityNote: "Availability not verified. Check directly.",
          confidence: "estimate",
          sourceIds: [],
        },
      ],
      transportation: {
        recommendedIntercity: {
          mode: "Train (Shatabdi Express)",
          description: "Morning train from New Delhi.",
          estimatedDuration: "4h 35m",
          estimatedCost: 3600,
          currency: "INR",
          confidence: "estimate",
          sourceIds: [],
        },
        localOptions: [
          {
            mode: "Auto-rickshaw",
            description: "Convenient for Old City hops.",
            estimatedCost: 1200,
            currency: "INR",
            confidence: "estimate",
            sourceIds: [],
          },
        ],
        caveats: ["Book train tickets in advance."],
      },
      budgetEstimates: {
        transportation: {
          amount: 4800,
          currency: "INR",
          confidence: "estimate",
          explanation: "Train + local autos",
          sourceIds: [],
        },
        accommodation: {
          amount: overrides.isComplete === false ? null : 5600,
          currency: "INR",
          confidence: overrides.isComplete === false ? "not_verified" : "estimate",
          explanation: "One night haveli",
          sourceIds: [],
        },
        food: {
          amount: 3000,
          currency: "INR",
          confidence: "estimate",
          explanation: "Local dining",
          sourceIds: [],
        },
        activities: {
          amount: 600,
          currency: "INR",
          confidence: "estimate",
          explanation: "Entry tickets",
          sourceIds: [],
        },
        miscellaneous: {
          amount: 1000,
          currency: "INR",
          confidence: "estimate",
          explanation: "Incidentals",
          sourceIds: [],
        },
      },
      costSavingSuggestions: [
        {
          title: "Use Jaipur Metro",
          description: "Save on Old City cab rides.",
          estimatedSavings: 500,
          currency: "INR",
          sourceIds: [],
        },
      ],
      travelTips: [
        {
          title: "Morning light",
          description: "Visit forts early.",
          category: "Timing",
          confidence: withSources ? "checked" : "estimate",
          sourceIds: withSources ? ["source-1"] : [],
        },
      ],
    },
    budgetSummary: {
      totalBudget: 25000,
      knownSubtotal: 15000,
      estimatedTotal: 15000,
      remainingOrOverage: 10000,
      overageAmount: 0,
      isComplete: true,
      isOverBudget: false,
      utilizationPercent: 60,
      currency: "INR",
      unavailableCategories: [],
      mismatchedCurrencyCategories: [],
      ...overrides,
    },
    sources: withSources
      ? [
          {
            id: "source-1",
            title: "Rajasthan Tourism",
            url: "https://tourism.rajasthan.gov.in",
            domain: "tourism.rajasthan.gov.in",
            excerpt: "Official Jaipur monument guide.",
            retrievedAt: "2026-12-08T10:00:00.000Z",
          },
        ]
      : [],
    generatedAt: "2026-12-08T10:00:00.000Z",
  };
}

describe("Tripwise Phase 5 UI components", () => {
  beforeEach(() => {
    useTripPlannerStore.getState().resetPlanner();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("renders PlanningState with honest loading copy and cancel action", () => {
    const store = useTripPlannerStore.getState();
    store.updateFormField("origin", "Delhi");
    store.updateFormField("destination", "Jaipur");

    const onCancel = vi.fn();
    render(<PlanningState onCancel={onCancel} />);

    expect(
      screen.getByText("Researching your perfect getaway..."),
    ).toBeTruthy();
    expect(screen.getByText(/Delhi → Jaipur/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Cancel and edit trip/i }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("renders complete budget, stay caveat, and verified sources in ItineraryView", () => {
    const plan = createPlanFixture();
    render(
      <ItineraryView
        plan={plan}
        onEditTrip={vi.fn()}
        onPlanAnother={vi.fn()}
      />,
    );

    expect(screen.getByText("Your Jaipur Getaway")).toBeTruthy();
    expect(screen.getByText("Remaining buffer")).toBeTruthy();
    expect(screen.getByText("₹10,000")).toBeTruthy();
    expect(
      screen.getByText("Availability not verified. Contact the property directly."),
    ).toBeTruthy();
    expect(screen.getByText("Rajasthan Tourism")).toBeTruthy();
  });

  it("renders incomplete budget state and empty source notice cleanly", () => {
    const plan = createPlanFixture(
      {
        knownSubtotal: 9400,
        estimatedTotal: null,
        remainingOrOverage: null,
        isComplete: false,
        utilizationPercent: null,
        unavailableCategories: ["accommodation"],
      },
      false,
    );

    render(
      <ItineraryView
        plan={plan}
        onEditTrip={vi.fn()}
        onPlanAnother={vi.fn()}
      />,
    );

    expect(
      screen.getByText(/Final total unavailable/i),
    ).toBeTruthy();
    expect(
      screen.getByText(/No public sources were returned for this query/i),
    ).toBeTruthy();
  });

  it("renders over-budget state with cost-saving adjustments", () => {
    const plan = createPlanFixture({
      knownSubtotal: 30000,
      estimatedTotal: 30000,
      remainingOrOverage: -5000,
      overageAmount: 5000,
      isComplete: true,
      isOverBudget: true,
      utilizationPercent: 120,
    });

    render(
      <ItineraryView
        plan={plan}
        onEditTrip={vi.fn()}
        onPlanAnother={vi.fn()}
      />,
    );

    expect(screen.getByText("Over budget by")).toBeTruthy();
    expect(screen.getByText("Realistic cost-saving adjustments")).toBeTruthy();
    expect(screen.getByText("Use Jaipur Metro")).toBeTruthy();
  });

  it("renders ErrorState and triggers retry / edit actions", () => {
    const onRetry = vi.fn();
    const onEdit = vi.fn();
    render(
      <ErrorState
        error={{
          code: "AI_OUTPUT_INVALID",
          message: "Could not parse itinerary.",
        }}
        onRetry={onRetry}
        onEditTrip={onEdit}
      />,
    );

    expect(
      screen.getByText("Your itinerary came back incomplete."),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /Try Again/i }));
    fireEvent.click(screen.getByRole("button", { name: /Edit Trip/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledTimes(1);
  });

  it("supports Edit Trip (preserves draft) and Plan Another Trip (resets store) via TripPlannerShell", () => {
    const store = useTripPlannerStore.getState();
    store.updateFormField("origin", "Mumbai");
    store.updateFormField("destination", "Goa");
    store.beginGeneration("req-1");
    store.setPlan("req-1", createPlanFixture());

    render(<TripPlannerShell />);
    fireEvent.click(screen.getByRole("button", { name: /Edit Trip/i }));

    expect(useTripPlannerStore.getState().status).toBe("idle");
    expect(useTripPlannerStore.getState().formDraft.origin).toBe("Mumbai");

    // Re-set plan and test Plan Another Trip
    useTripPlannerStore.getState().beginGeneration("req-2");
    useTripPlannerStore.getState().setPlan("req-2", createPlanFixture());
    fireEvent.click(screen.getByRole("button", { name: /Plan Another Trip/i }));

    expect(useTripPlannerStore.getState().status).toBe("idle");
    expect(useTripPlannerStore.getState().formDraft.origin).toBe("");
  });
});

