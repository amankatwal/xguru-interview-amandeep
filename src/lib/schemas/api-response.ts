import { z } from "zod";
import { itineraryOutputSchema } from "@/lib/schemas/itinerary-output";
import { tripInputSchema } from "@/lib/schemas/trip-input";
import {
  BUDGET_CATEGORIES,
  SUPPORTED_CURRENCY_CODES,
} from "@/lib/utils/constants";
import { APP_ERROR_CODES } from "@/lib/utils/errors";

export const normalisedSourceSchema = z.object({
  id: z.string().trim().min(1),
  title: z.string().trim().min(1),
  url: z.url(),
  domain: z.string().trim().min(1),
  excerpt: z.string().trim().min(1),
  retrievedAt: z.string().trim().min(1),
});

export const budgetSummarySchema = z.object({
  totalBudget: z.number().finite().positive(),
  knownSubtotal: z.number().finite().nonnegative(),
  estimatedTotal: z.number().finite().nonnegative().nullable(),
  remainingOrOverage: z.number().finite().nullable(),
  overageAmount: z.number().finite().nonnegative(),
  isComplete: z.boolean(),
  isOverBudget: z.boolean(),
  utilizationPercent: z.number().finite().nonnegative().nullable(),
  currency: z.enum(SUPPORTED_CURRENCY_CODES),
  unavailableCategories: z.array(z.enum(BUDGET_CATEGORIES)),
  mismatchedCurrencyCategories: z.array(z.enum(BUDGET_CATEGORIES)),
});

export const tripPlanDataSchema = z.object({
  trip: tripInputSchema,
  itinerary: itineraryOutputSchema,
  budgetSummary: budgetSummarySchema,
  sources: z.array(normalisedSourceSchema),
  generatedAt: z.string().trim().min(1),
});

export const apiErrorSchema = z.object({
  code: z.enum(APP_ERROR_CODES),
  message: z.string().trim().min(1),
  fieldErrors: z.record(z.string(), z.array(z.string())).optional(),
});

export const apiSuccessResponseSchema = z.object({
  success: z.literal(true),
  data: tripPlanDataSchema,
});

export const apiErrorResponseSchema = z.object({
  success: z.literal(false),
  error: apiErrorSchema,
});

export const tripPlanApiResponseSchema = z.discriminatedUnion("success", [
  apiSuccessResponseSchema,
  apiErrorResponseSchema,
]);

export type NormalisedSource = z.infer<typeof normalisedSourceSchema>;
export type BudgetSummary = z.infer<typeof budgetSummarySchema>;
export type TripPlanResponseData = z.infer<typeof tripPlanDataSchema>;
export type ApiError = z.infer<typeof apiErrorSchema>;
export type TripPlanApiResponse = z.infer<typeof tripPlanApiResponseSchema>;

