import type { BudgetSummary } from "@/lib/schemas/api-response";
import type { BudgetEstimates } from "@/lib/schemas/itinerary-output";
import {
  BUDGET_CATEGORIES,
  type BudgetCategoryKey,
  type SupportedCurrency,
} from "@/lib/utils/constants";
import { isSupportedCurrency } from "@/lib/utils/currency";

export class BudgetCalculationError extends Error {
  readonly code = "BUDGET_CALCULATION_ERROR";

  constructor(message: string) {
    super(message);
    this.name = "BudgetCalculationError";
  }
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Deterministically calculates budget totals, remaining buffer / overage, and
 * incomplete-estimate status from category estimates.
 *
 * Never coerces null into 0 and never treats an incomplete subtotal as a
 * complete trip estimate.
 */
export function calculateBudget(
  budgetEstimates: BudgetEstimates,
  totalBudget: number,
  tripCurrency: SupportedCurrency,
): BudgetSummary {
  if (!Number.isFinite(totalBudget) || totalBudget <= 0) {
    throw new BudgetCalculationError("Total budget must be a positive number.");
  }

  if (!isSupportedCurrency(tripCurrency)) {
    throw new BudgetCalculationError("Unsupported trip currency.");
  }

  let subtotal = 0;
  const unavailableCategories: BudgetCategoryKey[] = [];
  const mismatchedCurrencyCategories: BudgetCategoryKey[] = [];

  for (const category of BUDGET_CATEGORIES) {
    const entry = budgetEstimates[category];

    if (entry.amount === null) {
      unavailableCategories.push(category);
      continue;
    }

    if (!Number.isFinite(entry.amount) || entry.amount < 0) {
      throw new BudgetCalculationError(
        `Invalid cost amount for category "${category}".`,
      );
    }

    if (entry.currency !== tripCurrency) {
      mismatchedCurrencyCategories.push(category);
      continue;
    }

    subtotal += entry.amount;
  }

  const knownSubtotal = roundMoney(subtotal);
  const isComplete =
    unavailableCategories.length === 0 &&
    mismatchedCurrencyCategories.length === 0;
  const isOverBudget = knownSubtotal > totalBudget;
  const overageAmount = isOverBudget
    ? roundMoney(knownSubtotal - totalBudget)
    : 0;

  const estimatedTotal = isComplete ? knownSubtotal : null;
  const remainingOrOverage =
    isComplete || isOverBudget ? roundMoney(totalBudget - knownSubtotal) : null;
  const utilizationPercent =
    isComplete || isOverBudget
      ? Math.round((knownSubtotal / totalBudget) * 1000) / 10
      : null;

  return {
    totalBudget: roundMoney(totalBudget),
    knownSubtotal,
    estimatedTotal,
    remainingOrOverage,
    overageAmount,
    isComplete,
    isOverBudget,
    utilizationPercent,
    currency: tripCurrency,
    unavailableCategories,
    mismatchedCurrencyCategories,
  };
}

