import { ConfidenceBadge } from "@/components/itinerary/confidence-badge";
import { InlineSourceLinks } from "@/components/itinerary/source-list";
import type { NormalisedSource } from "@/lib/schemas/api-response";
import type { BudgetCategoryEstimate } from "@/lib/schemas/itinerary-output";
import type { BudgetCategoryKey } from "@/lib/utils/constants";
import { formatCurrency } from "@/lib/utils/currency";

const CATEGORY_LABELS: Record<BudgetCategoryKey, string> = {
  transportation: "Transportation",
  accommodation: "Accommodation",
  food: "Food",
  activities: "Activities",
  miscellaneous: "Miscellaneous",
};

const CATEGORY_DOT_COLORS: Record<BudgetCategoryKey, string> = {
  accommodation: "bg-primary",
  transportation: "bg-primary/70",
  food: "bg-secondary",
  activities: "bg-primary/40",
  miscellaneous: "bg-outline",
};

interface BudgetCategoryCardProps {
  category: BudgetCategoryKey;
  estimate: BudgetCategoryEstimate;
  sourceMap: ReadonlyMap<string, NormalisedSource>;
}

export function BudgetCategoryCard({
  category,
  estimate,
  sourceMap,
}: BudgetCategoryCardProps) {
  const isUnavailable = estimate.amount === null;

  return (
    <div className="p-3.5 rounded border border-outline-variant bg-surface-container-lowest flex flex-col justify-between gap-2.5">
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-on-surface-variant">
            <span
              className={`size-2.5 rounded-full shrink-0 ${CATEGORY_DOT_COLORS[category]}`}
              aria-hidden="true"
            />
            <span>{CATEGORY_LABELS[category]}</span>
          </div>
        </div>

        <p
          className={`font-body text-base font-semibold tabular-nums ${
            isUnavailable ? "text-on-surface-variant" : "text-on-surface"
          }`}
        >
          {isUnavailable
            ? "Unavailable"
            : formatCurrency(estimate.amount as number, estimate.currency)}
        </p>

        <ConfidenceBadge confidence={estimate.confidence} className="self-start" />
      </div>

      <p className="font-body text-xs text-on-surface-variant leading-snug">
        {estimate.explanation}
      </p>

      <InlineSourceLinks sourceIds={estimate.sourceIds} sourceMap={sourceMap} />
    </div>
  );
}

