import { describe, expect, it } from "vitest";
import {
  BudgetCalculationError,
  calculateBudget,
} from "@/lib/planning/calculate-budget";
import type { BudgetEstimates } from "@/lib/schemas/itinerary-output";

function makeBudgetEstimates(
  overrides: Partial<
    Record<keyof BudgetEstimates, Partial<BudgetEstimates["food"]>>
  > = {},
): BudgetEstimates {
  return {
    transportation: {
      amount: 5000,
      currency: "INR",
      confidence: "estimate",
      explanation: "Transport",
      sourceIds: [],
      ...overrides.transportation,
    },
    accommodation: {
      amount: 10000,
      currency: "INR",
      confidence: "estimate",
      explanation: "Stay",
      sourceIds: [],
      ...overrides.accommodation,
    },
    food: {
      amount: 4000,
      currency: "INR",
      confidence: "estimate",
      explanation: "Food",
      sourceIds: [],
      ...overrides.food,
    },
    activities: {
      amount: 2000,
      currency: "INR",
      confidence: "estimate",
      explanation: "Activities",
      sourceIds: [],
      ...overrides.activities,
    },
    miscellaneous: {
      amount: 1000,
      currency: "INR",
      confidence: "estimate",
      explanation: "Misc",
      sourceIds: [],
      ...overrides.miscellaneous,
    },
  };
}

describe("calculateBudget", () => {
  it("calculates complete under-budget and exact-budget totals", () => {
    const under = calculateBudget(makeBudgetEstimates(), 25000, "INR");
    expect(under.isComplete).toBe(true);
    expect(under.isOverBudget).toBe(false);
    expect(under.knownSubtotal).toBe(22000);
    expect(under.estimatedTotal).toBe(22000);
    expect(under.remainingOrOverage).toBe(3000);
    expect(under.overageAmount).toBe(0);
    expect(under.utilizationPercent).toBe(88);

    const exact = calculateBudget(makeBudgetEstimates(), 22000, "INR");
    expect(exact.isOverBudget).toBe(false);
    expect(exact.remainingOrOverage).toBe(0);
    expect(exact.utilizationPercent).toBe(100);
  });

  it("handles incomplete estimates without claiming under-budget", () => {
    const incomplete = calculateBudget(
      makeBudgetEstimates({ accommodation: { amount: null } }),
      25000,
      "INR",
    );

    expect(incomplete.isComplete).toBe(false);
    expect(incomplete.isOverBudget).toBe(false);
    expect(incomplete.knownSubtotal).toBe(12000);
    expect(incomplete.estimatedTotal).toBeNull();
    expect(incomplete.remainingOrOverage).toBeNull();
    expect(incomplete.unavailableCategories).toEqual(["accommodation"]);
  });

  it("flags over-budget even when other categories are missing", () => {
    const overIncomplete = calculateBudget(
      makeBudgetEstimates({
        accommodation: { amount: 26000 },
        activities: { amount: null },
      }),
      25000,
      "INR",
    );

    expect(overIncomplete.isComplete).toBe(false);
    expect(overIncomplete.isOverBudget).toBe(true);
    expect(overIncomplete.knownSubtotal).toBe(36000);
    expect(overIncomplete.overageAmount).toBe(11000);
    expect(overIncomplete.remainingOrOverage).toBe(-11000);
    expect(overIncomplete.unavailableCategories).toEqual(["activities"]);
  });

  it("rounds decimal values and tracks currency mismatches", () => {
    const decimal = calculateBudget(
      makeBudgetEstimates({
        transportation: { amount: 100.15 },
        accommodation: { amount: 200.2 },
        food: { amount: 50.35, currency: "USD" },
        activities: { amount: 0 },
        miscellaneous: { amount: 0 },
      }),
      500,
      "INR",
    );

    expect(decimal.knownSubtotal).toBe(300.35);
    expect(decimal.isComplete).toBe(false);
    expect(decimal.mismatchedCurrencyCategories).toEqual(["food"]);
  });

  it("rejects negative, non-finite, or unsupported currency inputs", () => {
    expect(() =>
      calculateBudget(
        makeBudgetEstimates({ food: { amount: -10 } }),
        20000,
        "INR",
      ),
    ).toThrow(BudgetCalculationError);

    expect(() =>
      calculateBudget(
        makeBudgetEstimates({ food: { amount: Number.NaN } }),
        20000,
        "INR",
      ),
    ).toThrow(BudgetCalculationError);

    expect(() =>
      // @ts-expect-error testing invalid runtime currency
      calculateBudget(makeBudgetEstimates(), 20000, "JPY"),
    ).toThrow(BudgetCalculationError);
  });
});

