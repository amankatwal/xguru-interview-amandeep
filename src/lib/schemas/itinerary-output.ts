import { z } from "zod";
import {
  CONFIDENCE_LEVELS,
  SUPPORTED_CURRENCY_CODES,
  TIME_OF_DAY_VALUES,
  TRIP_LIMITS,
} from "@/lib/utils/constants";

export const confidenceLevelSchema = z.enum(CONFIDENCE_LEVELS);
export const currencyCodeSchema = z.enum(SUPPORTED_CURRENCY_CODES);
export const timeOfDaySchema = z.enum(TIME_OF_DAY_VALUES);
export const sourceIdsSchema = z.array(z.string().trim().min(1));

const nonNegativeNullableCostSchema = z
  .number()
  .finite()
  .nonnegative()
  .nullable();

export const activitySchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(600),
  location: z.string().trim().min(1).max(160),
  timeOfDay: timeOfDaySchema,
  estimatedDuration: z.string().trim().min(1).max(60),
  estimatedCost: nonNegativeNullableCostSchema,
  currency: currencyCodeSchema,
  confidence: confidenceLevelSchema,
  sourceIds: sourceIdsSchema,
});

export const dayItinerarySchema = z.object({
  dayNumber: z.number().int().positive(),
  date: z.string().trim().min(1).nullable(),
  title: z.string().trim().min(1).max(160),
  summary: z.string().trim().min(1).max(500),
  activities: z
    .array(activitySchema)
    .min(1)
    .max(TRIP_LIMITS.MAX_ACTIVITIES_PER_DAY),
});

export const accommodationSuggestionSchema = z.object({
  name: z.string().trim().min(1).max(160).nullable(),
  area: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(500),
  estimatedPrice: nonNegativeNullableCostSchema,
  currency: currencyCodeSchema,
  availabilityNote: z.string().trim().min(1).max(240),
  confidence: confidenceLevelSchema,
  sourceIds: sourceIdsSchema,
});

export const localTransportOptionSchema = z.object({
  mode: z.string().trim().min(1).max(100),
  description: z.string().trim().min(1).max(400),
  estimatedCost: nonNegativeNullableCostSchema,
  currency: currencyCodeSchema,
  confidence: confidenceLevelSchema,
  sourceIds: sourceIdsSchema,
});

export const transportationSchema = z.object({
  recommendedIntercity: z.object({
    mode: z.string().trim().min(1).max(120),
    description: z.string().trim().min(1).max(500),
    estimatedDuration: z.string().trim().min(1).max(80),
    estimatedCost: nonNegativeNullableCostSchema,
    currency: currencyCodeSchema,
    confidence: confidenceLevelSchema,
    sourceIds: sourceIdsSchema,
  }),
  localOptions: z.array(localTransportOptionSchema).min(1),
  caveats: z.array(z.string().trim().min(1).max(300)),
});

export const budgetCategoryEstimateSchema = z.object({
  amount: nonNegativeNullableCostSchema,
  currency: currencyCodeSchema,
  confidence: confidenceLevelSchema,
  explanation: z.string().trim().min(1).max(300),
  sourceIds: sourceIdsSchema,
});

export const budgetEstimatesSchema = z.object({
  transportation: budgetCategoryEstimateSchema,
  accommodation: budgetCategoryEstimateSchema,
  food: budgetCategoryEstimateSchema,
  activities: budgetCategoryEstimateSchema,
  miscellaneous: budgetCategoryEstimateSchema,
});

export const costSavingSuggestionSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(400),
  estimatedSavings: nonNegativeNullableCostSchema,
  currency: currencyCodeSchema,
  sourceIds: sourceIdsSchema,
});

export const travelTipSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(400),
  category: z.string().trim().min(1).max(80),
  confidence: confidenceLevelSchema,
  sourceIds: sourceIdsSchema,
});

export const itineraryOverviewSchema = z.object({
  tripTitle: z.string().trim().min(1).max(160),
  summary: z.string().trim().min(1).max(600),
  destination: z.string().trim().min(1).max(160),
  origin: z.string().trim().min(1).max(160),
  durationDays: z
    .number()
    .int()
    .min(TRIP_LIMITS.MIN_TRIP_DAYS)
    .max(TRIP_LIMITS.MAX_TRIP_DAYS),
  travellerCount: z
    .number()
    .int()
    .min(TRIP_LIMITS.MIN_TRAVELLERS)
    .max(TRIP_LIMITS.MAX_TRAVELLERS),
});

export const itineraryOutputSchema = z
  .object({
    overview: itineraryOverviewSchema,
    days: z.array(dayItinerarySchema).min(1).max(TRIP_LIMITS.MAX_TRIP_DAYS),
    accommodations: z.array(accommodationSuggestionSchema).min(1),
    transportation: transportationSchema,
    budgetEstimates: budgetEstimatesSchema,
    costSavingSuggestions: z.array(costSavingSuggestionSchema),
    travelTips: z.array(travelTipSchema).min(1),
  })
  .superRefine((data, ctx) => {
    if (data.days.length !== data.overview.durationDays) {
      ctx.addIssue({
        code: "custom",
        path: ["days"],
        message: `Expected ${data.overview.durationDays} itinerary days, received ${data.days.length}.`,
      });
    }

    const seenDayNumbers = new Set<number>();
    data.days.forEach((day, index) => {
      if (seenDayNumbers.has(day.dayNumber)) {
        ctx.addIssue({
          code: "custom",
          path: ["days", index, "dayNumber"],
          message: `Duplicate day number ${day.dayNumber}.`,
        });
      }
      seenDayNumbers.add(day.dayNumber);

      if (day.dayNumber !== index + 1) {
        ctx.addIssue({
          code: "custom",
          path: ["days", index, "dayNumber"],
          message: `Day numbers must be sequential starting from 1 (expected ${index + 1}, got ${day.dayNumber}).`,
        });
      }
    });
  });

export type ConfidenceLevel = z.infer<typeof confidenceLevelSchema>;
export type Activity = z.infer<typeof activitySchema>;
export type DayItinerary = z.infer<typeof dayItinerarySchema>;
export type AccommodationSuggestion = z.infer<
  typeof accommodationSuggestionSchema
>;
export type TransportationPlan = z.infer<typeof transportationSchema>;
export type BudgetCategoryEstimate = z.infer<
  typeof budgetCategoryEstimateSchema
>;
export type BudgetEstimates = z.infer<typeof budgetEstimatesSchema>;
export type CostSavingSuggestion = z.infer<typeof costSavingSuggestionSchema>;
export type TravelTip = z.infer<typeof travelTipSchema>;
export type ItineraryOutput = z.infer<typeof itineraryOutputSchema>;

