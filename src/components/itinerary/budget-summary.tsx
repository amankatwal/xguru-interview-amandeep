"use client";

import { AlertTriangle, Info, Lightbulb } from "lucide-react";
import { motion } from "motion/react";
import { BudgetCategoryCard } from "@/components/itinerary/budget-category-card";
import { ConfidenceBadge } from "@/components/itinerary/confidence-badge";
import { InlineSourceLinks } from "@/components/itinerary/source-list";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type {
  BudgetSummary,
  NormalisedSource,
} from "@/lib/schemas/api-response";
import type {
  BudgetEstimates,
  CostSavingSuggestion,
} from "@/lib/schemas/itinerary-output";
import { BUDGET_CATEGORIES, type BudgetCategoryKey } from "@/lib/utils/constants";
import { formatCurrency } from "@/lib/utils/currency";
import { fadeInUp } from "@/lib/utils/motion";

const CATEGORY_DISPLAY: Record<BudgetCategoryKey, string> = {
  transportation: "Transportation",
  accommodation: "Accommodation",
  food: "Food",
  activities: "Activities",
  miscellaneous: "Miscellaneous",
};

const BAR_COLORS: Record<BudgetCategoryKey, string> = {
  accommodation: "bg-primary",
  transportation: "bg-primary/70",
  food: "bg-secondary",
  activities: "bg-primary/40",
  miscellaneous: "bg-outline",
};

interface BudgetSummaryProps {
  budgetSummary: BudgetSummary;
  budgetEstimates: BudgetEstimates;
  costSavingSuggestions: readonly CostSavingSuggestion[];
  travellerCount: number;
  durationDays: number;
  sourceMap: ReadonlyMap<string, NormalisedSource>;
}

export function BudgetSummarySection({
  budgetSummary,
  budgetEstimates,
  costSavingSuggestions,
  travellerCount,
  durationDays,
  sourceMap,
}: BudgetSummaryProps) {
  const {
    totalBudget,
    knownSubtotal,
    estimatedTotal,
    remainingOrOverage,
    overageAmount,
    isComplete,
    isOverBudget,
    utilizationPercent,
    currency,
    unavailableCategories,
    mismatchedCurrencyCategories,
  } = budgetSummary;

  const missingLabels = [
    ...unavailableCategories,
    ...mismatchedCurrencyCategories,
  ].map((c) => CATEGORY_DISPLAY[c]);

  return (
    <motion.section
      id="budget"
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      aria-labelledby="budget-heading"
      className="bg-surface-container-lowest border border-outline-variant rounded-lg p-5 sm:p-8 flex flex-col gap-6 scroll-mt-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h2
            id="budget-heading"
            className="font-headline text-2xl sm:text-3xl font-semibold text-on-surface"
          >
            Budget overview
          </h2>
          <p className="font-body text-xs sm:text-sm text-on-surface-variant">
            Estimated group total for {travellerCount}{" "}
            {travellerCount === 1 ? "traveller" : "travellers"} across{" "}
            {durationDays} {durationDays === 1 ? "day" : "days"}. Figures are
            planning estimates, not confirmed prices.
          </p>
        </div>

        <ConfidenceBadge confidence="estimate" className="self-start" />
      </div>

      {/* Top 3 Summary Figures */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded bg-surface-container-low border border-outline-variant">
          <span className="font-body text-xs font-medium text-on-surface-variant">
            Total group budget
          </span>
          <p className="font-body text-xl font-semibold text-on-surface tabular-nums mt-1">
            {formatCurrency(totalBudget, currency)}
          </p>
        </div>

        <div className="p-4 rounded bg-surface-container-low border border-outline-variant">
          <span className="font-body text-xs font-medium text-on-surface-variant">
            {isComplete ? "Estimated total cost" : "Known subtotal (partial)"}
          </span>
          <p
            className={`font-body text-xl font-semibold tabular-nums mt-1 ${
              isOverBudget ? "text-error" : "text-primary"
            }`}
          >
            {formatCurrency(
              isComplete && estimatedTotal !== null
                ? estimatedTotal
                : knownSubtotal,
              currency,
            )}
          </p>
        </div>

        {isOverBudget ? (
          <div className="p-4 rounded bg-error-container/60 border border-error/25">
            <span className="font-body text-xs font-medium text-on-error-container">
              Over budget by
            </span>
            <p className="font-body text-xl font-semibold text-error tabular-nums mt-1">
              {formatCurrency(overageAmount, currency)}
            </p>
          </div>
        ) : isComplete && remainingOrOverage !== null ? (
          <div className="p-4 rounded bg-primary-container/50 border border-primary/20">
            <span className="font-body text-xs font-medium text-on-primary-container">
              Remaining buffer
            </span>
            <p className="font-body text-xl font-semibold text-on-primary-container tabular-nums mt-1">
              {formatCurrency(remainingOrOverage, currency)}
            </p>
          </div>
        ) : (
          <div className="p-4 rounded bg-warning-container/60 border border-warning/25">
            <span className="font-body text-xs font-medium text-on-warning-container">
              Final total status
            </span>
            <p className="font-body text-sm font-semibold text-on-warning-container mt-1.5">
              Incomplete estimate
            </p>
          </div>
        )}
      </div>

      {/* State Alerts: Incomplete or Over-Budget */}
      {!isComplete ? (
        <Alert className="bg-warning-container/60 text-on-warning-container border-warning/30">
          <Info className="size-4 text-warning" aria-hidden="true" />
          <AlertTitle className="text-sm font-semibold">
            Final total unavailable — some cost categories could not be
            estimated
          </AlertTitle>
          <AlertDescription className="text-xs text-on-warning-container/90">
            Unavailable or unverified categories:{" "}
            <span className="font-medium">{missingLabels.join(", ")}</span>. The
            known subtotal above excludes those items.
          </AlertDescription>
        </Alert>
      ) : null}

      {isOverBudget ? (
        <Alert
          variant="destructive"
          className="bg-error-container/50 text-on-error-container border-error/30"
        >
          <AlertTriangle className="size-4 text-error" aria-hidden="true" />
          <AlertTitle className="text-sm font-semibold">
            Estimated costs exceed your budget by{" "}
            {formatCurrency(overageAmount, currency)}
          </AlertTitle>
          <AlertDescription className="text-xs text-on-error-container/90">
            {isComplete
              ? "Review the cost-saving adjustments below or increase your group budget."
              : "Even with some categories unavailable, the known subtotal already exceeds your total budget."}
          </AlertDescription>
        </Alert>
      ) : null}

      {/* Utilisation Bar */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-on-surface font-medium">
            Budget utilisation
          </span>
          <span className="text-on-surface-variant tabular-nums">
            {utilizationPercent !== null
              ? `${utilizationPercent}% of ${formatCurrency(totalBudget, currency)}`
              : `${formatCurrency(knownSubtotal, currency)} known so far`}
          </span>
        </div>

        <div className="w-full h-3 rounded-full bg-surface-container overflow-hidden flex">
          {BUDGET_CATEGORIES.map((category) => {
            const entry = budgetEstimates[category];
            if (entry.amount === null || entry.currency !== currency) {
              return null;
            }
            const pct = Math.min(
              100,
              Math.max(0, (entry.amount / totalBudget) * 100),
            );
            return (
              <div
                key={category}
                style={{ width: `${pct}%` }}
                className={BAR_COLORS[category]}
                title={`${CATEGORY_DISPLAY[category]}: ${formatCurrency(entry.amount, currency)}`}
              />
            );
          })}
        </div>
      </div>

      {/* Five Category Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {BUDGET_CATEGORIES.map((category) => (
          <BudgetCategoryCard
            key={category}
            category={category}
            estimate={budgetEstimates[category]}
            sourceMap={sourceMap}
          />
        ))}
      </div>

      {/* Cost-Saving Suggestions (highlighted when over budget or when provided) */}
      {isOverBudget && costSavingSuggestions.length > 0 ? (
        <div className="pt-4 border-t border-outline-variant flex flex-col gap-3">
          <div className="flex items-center gap-2 text-on-surface">
            <Lightbulb className="size-4 text-warning" aria-hidden="true" />
            <h3 className="font-body text-sm font-semibold">
              Realistic cost-saving adjustments
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {costSavingSuggestions.map((tip, idx) => (
              <div
                key={`${tip.title}-${idx}`}
                className="p-3.5 rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-body text-sm font-medium text-on-surface">
                    {tip.title}
                  </span>
                  {tip.estimatedSavings !== null ? (
                    <span className="font-mono text-xs text-primary font-medium tabular-nums shrink-0">
                      Save ~{formatCurrency(tip.estimatedSavings, tip.currency)}
                    </span>
                  ) : null}
                </div>
                <p className="font-body text-xs text-on-surface-variant">
                  {tip.description}
                </p>
                <InlineSourceLinks
                  sourceIds={tip.sourceIds}
                  sourceMap={sourceMap}
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </motion.section>
  );
}

