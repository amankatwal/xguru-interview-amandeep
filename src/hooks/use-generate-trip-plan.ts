"use client";

import { useCallback, useRef } from "react";
import { buildTripInputCandidate } from "@/hooks/use-trip-form";
import { tripPlanApiResponseSchema } from "@/lib/schemas/api-response";
import { tripInputSchema, type TripInput } from "@/lib/schemas/trip-input";
import { createAppError } from "@/lib/utils/errors";
import { formatZodFieldErrors } from "@/lib/utils/validation";
import { useTripPlannerStore } from "@/stores/trip-planner-store";

const CLIENT_REQUEST_TIMEOUT_MS = 60_000;

export function useGenerateTripPlan() {
  const abortControllerRef = useRef<AbortController | null>(null);

  const beginGeneration = useTripPlannerStore((s) => s.beginGeneration);
  const setPlan = useTripPlannerStore((s) => s.setPlan);
  const setPlanError = useTripPlannerStore((s) => s.setPlanError);
  const setFieldErrors = useTripPlannerStore((s) => s.setFieldErrors);
  const returnToEditing = useTripPlannerStore((s) => s.returnToEditing);

  const generateTripPlan = useCallback(
    async (validatedTrip: TripInput) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const requestId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      beginGeneration(requestId);

      const timeoutId = setTimeout(() => {
        controller.abort(new Error("Request timeout"));
      }, CLIENT_REQUEST_TIMEOUT_MS);

      try {
        const response = await fetch("/api/trips/plan", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(validatedTrip),
          signal: controller.signal,
        });

        let rawJson: unknown;
        try {
          rawJson = await response.json();
        } catch {
          setPlanError(
            requestId,
            createAppError(
              "INTERNAL_ERROR",
              "We received an unreadable response from the planning service. Please try again.",
            ),
          );
          return;
        }

        const parsed = tripPlanApiResponseSchema.safeParse(rawJson);
        if (!parsed.success) {
          setPlanError(
            requestId,
            createAppError(
              "INTERNAL_ERROR",
              "The planning response format was unexpected. Your trip details are safe; please try again.",
            ),
          );
          return;
        }

        if (parsed.data.success) {
          setPlan(requestId, parsed.data.data);
          return;
        }

        const apiError = parsed.data.error;
        if (apiError.code === "VALIDATION_ERROR" && apiError.fieldErrors) {
          const activeId = useTripPlannerStore.getState().requestId;
          if (activeId === requestId) {
            returnToEditing();
            setFieldErrors(apiError.fieldErrors);
          }
          return;
        }

        setPlanError(requestId, apiError);
      } catch (err) {
        if (controller.signal.aborted) {
          const reason = controller.signal.reason;
          const isTimeout =
            reason instanceof Error && reason.message === "Request timeout";
          if (isTimeout) {
            setPlanError(
              requestId,
              createAppError(
                "AI_PROVIDER_ERROR",
                "Planning took longer than expected. Your trip details are safe; please try again.",
              ),
            );
          }
          return;
        }

        const message =
          err instanceof Error && err.name === "AbortError"
            ? "Planning timed out. Your trip details are safe; please try again."
            : "Network connection failed while planning your trip. Please check your connection and try again.";

        setPlanError(requestId, createAppError("INTERNAL_ERROR", message));
      } finally {
        clearTimeout(timeoutId);
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
      }
    },
    [beginGeneration, returnToEditing, setFieldErrors, setPlan, setPlanError],
  );

  const retryTripPlan = useCallback(async () => {
    const draft = useTripPlannerStore.getState().formDraft;
    const candidate = buildTripInputCandidate(draft);
    const parsed = tripInputSchema.safeParse(candidate);

    if (!parsed.success) {
      returnToEditing();
      setFieldErrors(formatZodFieldErrors(parsed.error));
      return;
    }

    await generateTripPlan(parsed.data);
  }, [generateTripPlan, returnToEditing, setFieldErrors]);

  const cancelGeneration = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    returnToEditing();
  }, [returnToEditing]);

  return {
    generateTripPlan,
    retryTripPlan,
    cancelGeneration,
  };
}

