"use client";

import { useShallow } from "zustand/react/shallow";
import { FieldError } from "@/components/trip-form/field-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { TripDateMode } from "@/lib/schemas/trip-input";
import { TRIP_LIMITS } from "@/lib/utils/constants";
import { useTripPlannerStore } from "@/stores/trip-planner-store";

export function DateModeField() {
  const { dateMode, startDate, endDate, durationDays, fieldErrors } =
    useTripPlannerStore(
      useShallow((state) => ({
        dateMode: state.formDraft.dateMode,
        startDate: state.formDraft.startDate,
        endDate: state.formDraft.endDate,
        durationDays: state.formDraft.durationDays,
        fieldErrors: state.fieldErrors,
      })),
    );

  const updateFormField = useTripPlannerStore((state) => state.updateFormField);

  const startError = fieldErrors.startDate;
  const endError = fieldErrors.endDate;
  const durationError = fieldErrors.durationDays;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <span className="font-body text-sm font-medium text-on-surface">
          Travel dates <span className="text-error">*</span>
        </span>
        <Tabs
          value={dateMode}
          onValueChange={(value) => {
            if (value === "dates" || value === "duration") {
              updateFormField("dateMode", value as TripDateMode);
            }
          }}
        >
          <TabsList
            aria-label="Date selection mode"
            className="h-auto p-1 rounded bg-surface-container-low border border-outline-variant w-full sm:w-auto"
          >
            <TabsTrigger
              value="dates"
              className="min-h-[34px] px-3 py-1 rounded-sm text-xs font-medium data-active:bg-surface-container-lowest data-active:text-on-surface data-active:shadow-sm"
            >
              Exact dates
            </TabsTrigger>
            <TabsTrigger
              value="duration"
              className="min-h-[34px] px-3 py-1 rounded-sm text-xs font-medium data-active:bg-surface-container-lowest data-active:text-on-surface data-active:shadow-sm"
            >
              Trip duration
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {dateMode === "dates" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="trip-field-startDate"
              className="text-xs font-medium text-on-surface-variant"
            >
              Start date <span className="text-error">*</span>
            </Label>
            <Input
              id="trip-field-startDate"
              type="date"
              value={startDate}
              aria-invalid={Boolean(startError?.length)}
              aria-describedby={startError?.length ? "error-startDate" : undefined}
              onChange={(e) => updateFormField("startDate", e.target.value)}
              className="h-11 rounded bg-surface-container-lowest border-outline-variant px-3.5 text-sm text-on-surface tabular-nums focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary aria-invalid:border-error aria-invalid:ring-error/20"
            />
            <FieldError id="error-startDate" messages={startError} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="trip-field-endDate"
              className="text-xs font-medium text-on-surface-variant"
            >
              End date <span className="text-error">*</span>
            </Label>
            <Input
              id="trip-field-endDate"
              type="date"
              min={startDate || undefined}
              value={endDate}
              aria-invalid={Boolean(endError?.length)}
              aria-describedby={endError?.length ? "error-endDate" : undefined}
              onChange={(e) => updateFormField("endDate", e.target.value)}
              className="h-11 rounded bg-surface-container-lowest border-outline-variant px-3.5 text-sm text-on-surface tabular-nums focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary aria-invalid:border-error aria-invalid:ring-error/20"
            />
            <FieldError id="error-endDate" messages={endError} />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="trip-field-durationDays"
              className="text-xs font-medium text-on-surface-variant"
            >
              Number of days <span className="text-error">*</span>
            </Label>
            <Input
              id="trip-field-durationDays"
              type="number"
              min={TRIP_LIMITS.MIN_TRIP_DAYS}
              max={TRIP_LIMITS.MAX_TRIP_DAYS}
              step={1}
              value={durationDays}
              placeholder="4"
              aria-invalid={Boolean(durationError?.length)}
              aria-describedby={
                durationError?.length ? "error-durationDays" : undefined
              }
              onChange={(e) => updateFormField("durationDays", e.target.value)}
              className="h-11 rounded bg-surface-container-lowest border-outline-variant px-3.5 text-sm text-on-surface tabular-nums focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary aria-invalid:border-error aria-invalid:ring-error/20"
            />
            <FieldError id="error-durationDays" messages={durationError} />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label
              htmlFor="trip-field-startDate"
              className="text-xs font-medium text-on-surface-variant"
            >
              Start date <span className="font-normal">(optional)</span>
            </Label>
            <Input
              id="trip-field-startDate"
              type="date"
              value={startDate}
              aria-invalid={Boolean(startError?.length)}
              aria-describedby={startError?.length ? "error-startDate" : undefined}
              onChange={(e) => updateFormField("startDate", e.target.value)}
              className="h-11 rounded bg-surface-container-lowest border-outline-variant px-3.5 text-sm text-on-surface tabular-nums focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary aria-invalid:border-error aria-invalid:ring-error/20"
            />
            <FieldError id="error-startDate" messages={startError} />
          </div>
        </div>
      )}
    </div>
  );
}

