"use client";

import { useShallow } from "zustand/react/shallow";
import { FieldError } from "@/components/trip-form/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CURRENCY_CONFIG,
  SUPPORTED_CURRENCY_CODES,
  type SupportedCurrency,
} from "@/lib/utils/constants";
import { isSupportedCurrency } from "@/lib/utils/currency";
import { useTripPlannerStore } from "@/stores/trip-planner-store";

export function BudgetField() {
  const { budget, currency, budgetError } = useTripPlannerStore(
    useShallow((state) => ({
      budget: state.formDraft.budget,
      currency: state.formDraft.currency,
      budgetError: state.fieldErrors.budget,
    })),
  );

  const updateFormField = useTripPlannerStore((state) => state.updateFormField);
  const hasError = Boolean(budgetError?.length);

  return (
    <div className="flex flex-col gap-1.5">
      <Label
        htmlFor="trip-field-budget"
        className="text-sm font-medium text-on-surface"
      >
        Total budget <span className="text-error">*</span>
      </Label>

      <div
        className={`flex rounded border bg-surface-container-lowest overflow-hidden focus-within:ring-1 ${
          hasError
            ? "border-error focus-within:border-error focus-within:ring-error"
            : "border-outline-variant focus-within:border-primary focus-within:ring-primary"
        }`}
      >
        <Select
          value={currency}
          onValueChange={(value) => {
            if (value && isSupportedCurrency(value)) {
              updateFormField("currency", value as SupportedCurrency);
            }
          }}
        >
          <SelectTrigger
            aria-label="Currency"
            className="h-11 rounded-none border-0 border-r border-outline-variant bg-surface-container-low px-3 text-sm font-medium text-on-surface focus-visible:ring-0"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SUPPORTED_CURRENCY_CODES.map((code) => (
              <SelectItem key={code} value={code}>
                {CURRENCY_CONFIG[code].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          id="trip-field-budget"
          type="number"
          min={1}
          step="any"
          inputMode="decimal"
          value={budget}
          placeholder="45000"
          aria-invalid={hasError}
          aria-describedby={hasError ? "error-budget budget-helper" : "budget-helper"}
          onChange={(e) => updateFormField("budget", e.target.value)}
          className="h-11 flex-1 rounded-none border-0 bg-transparent px-3.5 text-sm text-on-surface tabular-nums focus-visible:ring-0 shadow-none"
        />
      </div>

      <p id="budget-helper" className="font-body text-xs text-on-surface-variant">
        Total budget for the entire group, including stays and travel.
      </p>
      <FieldError id="error-budget" messages={budgetError} />
    </div>
  );
}

