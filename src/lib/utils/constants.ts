export const SUPPORTED_INTEREST_IDS = [
  "food",
  "adventure",
  "culture",
  "nature",
  "shopping",
  "nightlife",
  "relaxation",
  "history",
  "family",
  "photography",
] as const;

export type InterestId = (typeof SUPPORTED_INTEREST_IDS)[number];

export interface InterestOption {
  id: InterestId;
  label: string;
}

export const SUPPORTED_INTERESTS: readonly InterestOption[] = [
  { id: "food", label: "Food & Cuisine" },
  { id: "adventure", label: "Adventure" },
  { id: "culture", label: "Culture & Heritage" },
  { id: "nature", label: "Nature" },
  { id: "shopping", label: "Shopping" },
  { id: "nightlife", label: "Nightlife" },
  { id: "relaxation", label: "Relaxation" },
  { id: "history", label: "History" },
  { id: "family", label: "Family Activities" },
  { id: "photography", label: "Photography" },
] as const;

export const TRAVEL_PACE_VALUES = ["relaxed", "balanced", "packed"] as const;
export type TravelPace = (typeof TRAVEL_PACE_VALUES)[number];

export const DEFAULT_TRAVEL_PACE: TravelPace = "balanced";

export const ACCOMMODATION_PREFERENCE_VALUES = [
  "budget",
  "mid-range",
  "premium",
  "flexible",
] as const;
export type AccommodationPreference =
  (typeof ACCOMMODATION_PREFERENCE_VALUES)[number];

export const DEFAULT_ACCOMMODATION_PREFERENCE: AccommodationPreference =
  "flexible";

export const SUPPORTED_CURRENCY_CODES = ["INR", "USD", "EUR", "GBP"] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCY_CODES)[number];

export const DEFAULT_CURRENCY: SupportedCurrency = "INR";

export interface CurrencyMetadata {
  code: SupportedCurrency;
  symbol: string;
  label: string;
  locale: string;
}

export const CURRENCY_CONFIG: Record<SupportedCurrency, CurrencyMetadata> = {
  INR: {
    code: "INR",
    symbol: "₹",
    label: "INR (₹)",
    locale: "en-IN",
  },
  USD: {
    code: "USD",
    symbol: "$",
    label: "USD ($)",
    locale: "en-US",
  },
  EUR: {
    code: "EUR",
    symbol: "€",
    label: "EUR (€)",
    locale: "en-IE",
  },
  GBP: {
    code: "GBP",
    symbol: "£",
    label: "GBP (£)",
    locale: "en-GB",
  },
};

export const CONFIDENCE_LEVELS = [
  "checked",
  "estimate",
  "not_verified",
] as const;
export type ConfidenceLevel = (typeof CONFIDENCE_LEVELS)[number];

export const CONFIDENCE_LABELS: Record<ConfidenceLevel, string> = {
  checked: "Checked from source",
  estimate: "Estimate",
  not_verified: "Not verified",
};

export const TIME_OF_DAY_VALUES = ["morning", "afternoon", "evening"] as const;
export type TimeOfDay = (typeof TIME_OF_DAY_VALUES)[number];

export const BUDGET_CATEGORIES = [
  "transportation",
  "accommodation",
  "food",
  "activities",
  "miscellaneous",
] as const;
export type BudgetCategoryKey = (typeof BUDGET_CATEGORIES)[number];

/**
 * Centralised MVP limits.
 * Locations, duration, travellers, notes, and body size are bounded to keep
 * prompts focused, costs predictable, and requests safe.
 */
export const TRIP_LIMITS = {
  MIN_LOCATION_LENGTH: 2,
  MAX_LOCATION_LENGTH: 120,
  MIN_TRIP_DAYS: 1,
  MAX_TRIP_DAYS: 30,
  MIN_TRAVELLERS: 1,
  MAX_TRAVELLERS: 16,
  MIN_INTERESTS: 1,
  MAX_INTERESTS: SUPPORTED_INTEREST_IDS.length,
  MAX_NOTES_LENGTH: 500,
  MIN_BUDGET_AMOUNT: 1,
  MAX_BUDGET_AMOUNT: 100_000_000,
  MAX_ACTIVITIES_PER_DAY: 6,
  MAX_REQUEST_BODY_BYTES: 16 * 1024, // 16 KB
} as const;

