export const APP_ERROR_CODES = [
  "VALIDATION_ERROR",
  "INVALID_JSON",
  "REQUEST_TOO_LARGE",
  "SEARCH_FAILED",
  "SEARCH_PROVIDER_ERROR",
  "AI_PROVIDER_ERROR",
  "AI_OUTPUT_INVALID",
  "BUDGET_CALCULATION_ERROR",
  "RATE_LIMITED",
  "INTERNAL_ERROR",
] as const;

export type AppErrorCode = (typeof APP_ERROR_CODES)[number];

export type FieldErrors = Record<string, string[]>;

export interface AppErrorPayload {
  code: AppErrorCode;
  message: string;
  fieldErrors?: FieldErrors;
}

export const ERROR_HTTP_STATUS: Record<AppErrorCode, number> = {
  VALIDATION_ERROR: 400,
  INVALID_JSON: 400,
  REQUEST_TOO_LARGE: 413,
  SEARCH_FAILED: 502,
  SEARCH_PROVIDER_ERROR: 502,
  AI_PROVIDER_ERROR: 502,
  AI_OUTPUT_INVALID: 422,
  BUDGET_CALCULATION_ERROR: 422,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
};

export const SAFE_ERROR_MESSAGES: Record<AppErrorCode, string> = {
  VALIDATION_ERROR: "Please check the highlighted trip details.",
  INVALID_JSON: "The trip request could not be read. Please try again.",
  REQUEST_TOO_LARGE: "Your trip request is too large. Please shorten your notes.",
  SEARCH_FAILED:
    "We couldn't retrieve destination information right now. Please try again.",
  SEARCH_PROVIDER_ERROR:
    "We couldn't retrieve destination information right now. Please try again.",
  AI_PROVIDER_ERROR:
    "The itinerary service is temporarily unavailable. Your trip details are safe; please try again.",
  AI_OUTPUT_INVALID:
    "The itinerary could not be generated in a usable format. Your trip details are safe; please try again.",
  BUDGET_CALCULATION_ERROR:
    "We couldn't verify the trip cost breakdown. Your trip details are safe; please try again.",
  RATE_LIMITED:
    "The planning service is temporarily busy. Please wait a moment and retry.",
  INTERNAL_ERROR:
    "Something unexpected went wrong while planning your trip. Please try again.",
};

export function getHttpStatusForError(code: AppErrorCode): number {
  return ERROR_HTTP_STATUS[code];
}

export function createAppError(
  code: AppErrorCode,
  message: string = SAFE_ERROR_MESSAGES[code],
  fieldErrors?: FieldErrors,
): AppErrorPayload {
  if (fieldErrors && Object.keys(fieldErrors).length > 0) {
    return { code, message, fieldErrors };
  }
  return { code, message };
}

