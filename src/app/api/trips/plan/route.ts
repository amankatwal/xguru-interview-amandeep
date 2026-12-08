import { NextResponse } from "next/server";
import {
  AIGenerationError,
  generateStructuredItinerary,
} from "@/lib/ai/generate-itinerary";
import {
  BudgetCalculationError,
  calculateBudget,
} from "@/lib/planning/calculate-budget";
import { tripPlanApiResponseSchema } from "@/lib/schemas/api-response";
import { tripInputSchema } from "@/lib/schemas/trip-input";
import { searchDestinationInfo, TavilySearchError } from "@/lib/search/tavily";
import { TRIP_LIMITS } from "@/lib/utils/constants";
import { ServerConfigError } from "@/lib/utils/env";
import {
  createAppError,
  getHttpStatusForError,
  type AppErrorCode,
  type FieldErrors,
} from "@/lib/utils/errors";
import { formatZodFieldErrors } from "@/lib/utils/validation";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
} as const;

class BodyTooLargeError extends Error {
  constructor() {
    super("Request body exceeds maximum allowed size.");
    this.name = "BodyTooLargeError";
  }
}

function errorResponse(
  code: AppErrorCode,
  message?: string,
  fieldErrors?: FieldErrors,
) {
  const payload = {
    success: false as const,
    error: createAppError(code, message, fieldErrors),
  };

  return NextResponse.json(payload, {
    status: getHttpStatusForError(code),
    headers: NO_STORE_HEADERS,
  });
}

async function readBoundedJsonBody(
  request: Request,
  maxBytes: number,
): Promise<unknown> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      throw new BodyTooLargeError();
    }
  }

  if (!request.body) {
    const text = await request.text();
    const byteLength = new TextEncoder().encode(text).byteLength;
    if (byteLength > maxBytes) {
      throw new BodyTooLargeError();
    }
    return JSON.parse(text);
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => undefined);
          throw new BodyTooLargeError();
        }
        chunks.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const text = new TextDecoder().decode(merged);
  return JSON.parse(text);
}

function logRouteFailure(
  correlationId: string,
  stage: string,
  code: AppErrorCode,
  startedAt: number,
) {
  console.error(
    JSON.stringify({
      event: "trip_plan_failed",
      correlationId,
      stage,
      code,
      durationMs: Date.now() - startedAt,
    }),
  );
}

export async function POST(request: Request) {
  const correlationId = crypto.randomUUID();
  const startedAt = Date.now();

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return errorResponse("INVALID_JSON");
  }

  let rawBody: unknown;
  try {
    rawBody = await readBoundedJsonBody(
      request,
      TRIP_LIMITS.MAX_REQUEST_BODY_BYTES,
    );
  } catch (err) {
    if (err instanceof BodyTooLargeError) {
      logRouteFailure(
        correlationId,
        "body_read",
        "REQUEST_TOO_LARGE",
        startedAt,
      );
      return errorResponse("REQUEST_TOO_LARGE");
    }
    logRouteFailure(correlationId, "body_parse", "INVALID_JSON", startedAt);
    return errorResponse("INVALID_JSON");
  }

  const parsedInput = tripInputSchema.safeParse(rawBody);
  if (!parsedInput.success) {
    const fieldErrors = formatZodFieldErrors(parsedInput.error);
    return errorResponse("VALIDATION_ERROR", undefined, fieldErrors);
  }

  const trip = parsedInput.data;

  // Step 3: Retrieve public information from Tavily
  let sources;
  try {
    sources = await searchDestinationInfo(trip);
  } catch (err) {
    if (err instanceof TavilySearchError) {
      logRouteFailure(correlationId, "search", err.code, startedAt);
      return errorResponse(err.code);
    }
    if (err instanceof ServerConfigError) {
      logRouteFailure(
        correlationId,
        "search_config",
        "SEARCH_PROVIDER_ERROR",
        startedAt,
      );
      return errorResponse("SEARCH_PROVIDER_ERROR");
    }
    logRouteFailure(
      correlationId,
      "search_unknown",
      "SEARCH_PROVIDER_ERROR",
      startedAt,
    );
    return errorResponse("SEARCH_PROVIDER_ERROR");
  }

  // Step 4 & 5: Generate & validate structured itinerary via OpenAI
  let itinerary;
  try {
    itinerary = await generateStructuredItinerary(trip, sources);
  } catch (err) {
    if (err instanceof AIGenerationError) {
      logRouteFailure(correlationId, "ai_generation", err.code, startedAt);
      return errorResponse(err.code);
    }
    if (err instanceof ServerConfigError) {
      logRouteFailure(
        correlationId,
        "ai_config",
        "AI_PROVIDER_ERROR",
        startedAt,
      );
      return errorResponse("AI_PROVIDER_ERROR");
    }
    logRouteFailure(
      correlationId,
      "ai_unknown",
      "AI_PROVIDER_ERROR",
      startedAt,
    );
    return errorResponse("AI_PROVIDER_ERROR");
  }

  // Step 6: Deterministic budget calculation
  let budgetSummary;
  try {
    budgetSummary = calculateBudget(
      itinerary.budgetEstimates,
      trip.budget,
      trip.currency,
    );
  } catch (err) {
    if (err instanceof BudgetCalculationError) {
      logRouteFailure(
        correlationId,
        "budget_calculation",
        "BUDGET_CALCULATION_ERROR",
        startedAt,
      );
      return errorResponse("BUDGET_CALCULATION_ERROR");
    }
    logRouteFailure(
      correlationId,
      "budget_unknown",
      "INTERNAL_ERROR",
      startedAt,
    );
    return errorResponse("INTERNAL_ERROR");
  }

  // Step 7: Validate final response envelope
  const candidateResponse = {
    success: true as const,
    data: {
      trip,
      itinerary,
      budgetSummary,
      sources,
      generatedAt: new Date().toISOString(),
    },
  };

  const validatedResponse = tripPlanApiResponseSchema.safeParse(candidateResponse);
  if (!validatedResponse.success) {
    logRouteFailure(
      correlationId,
      "response_validation",
      "INTERNAL_ERROR",
      startedAt,
    );
    return errorResponse("INTERNAL_ERROR");
  }

  return NextResponse.json(validatedResponse.data, {
    status: 200,
    headers: NO_STORE_HEADERS,
  });
}
