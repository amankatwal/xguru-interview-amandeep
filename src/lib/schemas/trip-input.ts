import { z } from "zod";
import {
  ACCOMMODATION_PREFERENCE_VALUES,
  DEFAULT_ACCOMMODATION_PREFERENCE,
  DEFAULT_CURRENCY,
  DEFAULT_TRAVEL_PACE,
  SUPPORTED_CURRENCY_CODES,
  SUPPORTED_INTEREST_IDS,
  TRAVEL_PACE_VALUES,
  TRIP_LIMITS,
  type AccommodationPreference,
  type InterestId,
  type SupportedCurrency,
  type TravelPace,
} from "@/lib/utils/constants";
import {
  compareISODate,
  getTodayISODate,
  getTripDayCount,
  isValidISODate,
} from "@/lib/utils/dates";

const MEANINGFUL_LOCATION_REGEX = /[\p{L}\p{N}]/u;

const locationFieldSchema = (label: string) =>
  z
    .string()
    .trim()
    .min(
      TRIP_LIMITS.MIN_LOCATION_LENGTH,
      `${label} must be at least ${TRIP_LIMITS.MIN_LOCATION_LENGTH} characters.`,
    )
    .max(
      TRIP_LIMITS.MAX_LOCATION_LENGTH,
      `${label} must be ${TRIP_LIMITS.MAX_LOCATION_LENGTH} characters or fewer.`,
    )
    .refine(
      (val) => MEANINGFUL_LOCATION_REGEX.test(val),
      `Enter a valid ${label.toLowerCase()}.`,
    );

const isoDateFieldSchema = (label: string) =>
  z
    .string()
    .trim()
    .refine((val) => isValidISODate(val), {
      message: `Enter a valid ${label.toLowerCase()} in YYYY-MM-DD format.`,
    });

const optionalIsoDateFieldSchema = (label: string) =>
  z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
    isoDateFieldSchema(label).optional(),
  );

const commonTripFields = {
  origin: locationFieldSchema("Departure location"),
  destination: locationFieldSchema("Destination"),
  budget: z
    .number({ message: "Enter a valid budget amount." })
    .finite("Budget must be a finite number.")
    .min(
      TRIP_LIMITS.MIN_BUDGET_AMOUNT,
      "Enter a budget greater than 0 for your group.",
    )
    .max(
      TRIP_LIMITS.MAX_BUDGET_AMOUNT,
      `Budget cannot exceed ${TRIP_LIMITS.MAX_BUDGET_AMOUNT.toLocaleString("en-US")}.`,
    ),
  currency: z.enum(SUPPORTED_CURRENCY_CODES, {
    message: "Select a supported currency.",
  }),
  travellerCount: z
    .number({ message: "Enter a valid traveller count." })
    .int("Traveller count must be a whole number.")
    .min(
      TRIP_LIMITS.MIN_TRAVELLERS,
      `At least ${TRIP_LIMITS.MIN_TRAVELLERS} traveller is required.`,
    )
    .max(
      TRIP_LIMITS.MAX_TRAVELLERS,
      `Maximum ${TRIP_LIMITS.MAX_TRAVELLERS} travellers supported.`,
    ),
  interests: z
    .array(
      z.enum(SUPPORTED_INTEREST_IDS, {
        message: "One or more selected interests are not supported.",
      }),
    )
    .min(
      TRIP_LIMITS.MIN_INTERESTS,
      "Select at least one interest so we can tailor your itinerary.",
    )
    .max(
      TRIP_LIMITS.MAX_INTERESTS,
      `Select up to ${TRIP_LIMITS.MAX_INTERESTS} interests.`,
    )
    .refine((items) => new Set(items).size === items.length, {
      message: "Duplicate interests are not allowed.",
    }),
  travelPace: z.enum(TRAVEL_PACE_VALUES, {
    message: "Select a valid travel pace.",
  }),
  accommodationPreference: z.enum(ACCOMMODATION_PREFERENCE_VALUES, {
    message: "Select a valid accommodation preference.",
  }),
  additionalNotes: z
    .string()
    .trim()
    .max(
      TRIP_LIMITS.MAX_NOTES_LENGTH,
      `Additional notes must be ${TRIP_LIMITS.MAX_NOTES_LENGTH} characters or fewer.`,
    )
    .transform((val) => (val.length === 0 ? undefined : val))
    .optional(),
};

const dateBasedTripSchema = z.object({
  dateMode: z.literal("dates"),
  startDate: isoDateFieldSchema("Start date"),
  endDate: isoDateFieldSchema("End date"),
  ...commonTripFields,
});

const durationBasedTripSchema = z.object({
  dateMode: z.literal("duration"),
  durationDays: z
    .number({ message: "Enter a valid trip duration." })
    .int("Duration must be a whole number of days.")
    .min(
      TRIP_LIMITS.MIN_TRIP_DAYS,
      `Trip duration must be at least ${TRIP_LIMITS.MIN_TRIP_DAYS} day.`,
    )
    .max(
      TRIP_LIMITS.MAX_TRIP_DAYS,
      `Trip duration cannot exceed ${TRIP_LIMITS.MAX_TRIP_DAYS} days.`,
    ),
  startDate: optionalIsoDateFieldSchema("Start date"),
  ...commonTripFields,
});

export const tripInputSchema = z
  .discriminatedUnion("dateMode", [
    dateBasedTripSchema,
    durationBasedTripSchema,
  ])
  .superRefine((data, ctx) => {
    const today = getTodayISODate();

    if (data.dateMode === "dates") {
      if (!isValidISODate(data.startDate) || !isValidISODate(data.endDate)) {
        return;
      }

      if (compareISODate(data.startDate, today) < 0) {
        ctx.addIssue({
          code: "custom",
          path: ["startDate"],
          message: "Start date cannot be in the past.",
        });
      }

      if (compareISODate(data.endDate, data.startDate) < 0) {
        ctx.addIssue({
          code: "custom",
          path: ["endDate"],
          message: "End date must be on or after your start date.",
        });
        return;
      }

      const dayCount = getTripDayCount(data.startDate, data.endDate);
      if (dayCount !== null && dayCount > TRIP_LIMITS.MAX_TRIP_DAYS) {
        ctx.addIssue({
          code: "custom",
          path: ["endDate"],
          message: `Trip duration cannot exceed ${TRIP_LIMITS.MAX_TRIP_DAYS} days.`,
        });
      }
      return;
    }

    if (
      data.startDate &&
      isValidISODate(data.startDate) &&
      compareISODate(data.startDate, today) < 0
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["startDate"],
        message: "Start date cannot be in the past.",
      });
    }
  });

export type TripInput = z.infer<typeof tripInputSchema>;
export type TripDateMode = TripInput["dateMode"];

/**
 * Editable client form draft. Intentionally allows incomplete strings while
 * the user is typing; converted and validated against tripInputSchema on submit.
 */
export interface TripFormDraft {
  origin: string;
  destination: string;
  dateMode: TripDateMode;
  startDate: string;
  endDate: string;
  durationDays: number | string;
  budget: number | string;
  currency: SupportedCurrency;
  travellerCount: number | string;
  interests: InterestId[];
  travelPace: TravelPace;
  accommodationPreference: AccommodationPreference;
  additionalNotes: string;
}

export function createInitialTripFormDraft(): TripFormDraft {
  return {
    origin: "",
    destination: "",
    dateMode: "dates",
    startDate: "",
    endDate: "",
    durationDays: 4,
    budget: "",
    currency: DEFAULT_CURRENCY,
    travellerCount: 2,
    interests: [],
    travelPace: DEFAULT_TRAVEL_PACE,
    accommodationPreference: DEFAULT_ACCOMMODATION_PREFERENCE,
    additionalNotes: "",
  };
}
