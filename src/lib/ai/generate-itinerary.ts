import { APICallError, generateText, Output } from "ai";
import { getOpenAIModel } from "@/lib/ai/openai";
import {
  buildCorrectionPrompt,
  buildItinerarySystemPrompt,
  buildItineraryUserPrompt,
} from "@/lib/ai/prompts";
import { validateAndNormaliseItinerary } from "@/lib/planning/validate-itinerary";
import { verifySourceReferences } from "@/lib/planning/verify-source-references";
import type { NormalisedSource } from "@/lib/schemas/api-response";
import {
  itineraryOutputSchema,
  type ItineraryOutput,
} from "@/lib/schemas/itinerary-output";
import type { TripInput } from "@/lib/schemas/trip-input";
import { ServerConfigError } from "@/lib/utils/env";

const GENERATION_TIMEOUT_MS = 45_000;

export class AIGenerationError extends Error {
  readonly code: "AI_PROVIDER_ERROR" | "AI_OUTPUT_INVALID" | "RATE_LIMITED";

  constructor(
    code: "AI_PROVIDER_ERROR" | "AI_OUTPUT_INVALID" | "RATE_LIMITED",
    message: string,
  ) {
    super(message);
    this.name = "AIGenerationError";
    this.code = code;
  }
}

export type GenerateTextFn = typeof generateText;

export interface GenerateItineraryOptions {
  generateTextFn?: GenerateTextFn;
  timeoutMs?: number;
}

function logSafeProviderDiagnostic(err: unknown) {
  if (APICallError.isInstance(err)) {
    let errorType: string | undefined;
    let errorCode: string | undefined;
    let errorParam: string | undefined;
    let errorMessage: string | undefined;
    if (err.responseBody) {
      try {
        const parsed = JSON.parse(err.responseBody) as {
          error?: {
            type?: string;
            code?: string;
            param?: string;
            message?: string;
          };
        };
        errorType = parsed.error?.type;
        errorCode = parsed.error?.code;
        errorParam = parsed.error?.param;
        errorMessage = parsed.error?.message;
      } catch {
        // ignore non-JSON body
      }
    }
    const requestId = err.responseHeaders?.["x-request-id"];
    console.error(
      JSON.stringify({
        event: "openai_upstream_error",
        statusCode: err.statusCode,
        errorType,
        errorCode,
        errorParam,
        errorMessage,
        requestId,
      }),
    );
    return;
  }

  if (err instanceof Error) {
    console.error(
      JSON.stringify({
        event: "openai_client_error",
        name: err.name,
      }),
    );
  }
}

function classifyProviderError(err: unknown): AIGenerationError {
  if (err instanceof AIGenerationError) return err;
  if (err instanceof ServerConfigError) {
    return new AIGenerationError("AI_PROVIDER_ERROR", err.message);
  }

  logSafeProviderDiagnostic(err);

  if (APICallError.isInstance(err)) {
    if (err.statusCode === 429) {
      return new AIGenerationError(
        "RATE_LIMITED",
        "AI provider rate limit reached.",
      );
    }
    return new AIGenerationError(
      "AI_PROVIDER_ERROR",
      "AI provider request failed.",
    );
  }

  if (err instanceof Error && err.name === "AbortError") {
    return new AIGenerationError(
      "AI_PROVIDER_ERROR",
      "AI itinerary generation timed out.",
    );
  }

  // Output / schema errors from AI SDK (e.g., NoObjectGeneratedError)
  if (
    err instanceof Error &&
    (err.name.includes("NoObjectGenerated") ||
      err.name.includes("TypeValidation") ||
      err.name.includes("JSONParse"))
  ) {
    return new AIGenerationError(
      "AI_OUTPUT_INVALID",
      "Model did not produce a valid structured itinerary.",
    );
  }

  return new AIGenerationError(
    "AI_PROVIDER_ERROR",
    "AI itinerary generation failed.",
  );
}

/**
 * Generates and validates a structured itinerary using OpenAI via Vercel AI SDK
 * (`generateText` + `Output.object`), with at most one bounded retry on
 * structured output / consistency validation failures.
 */
export async function generateStructuredItinerary(
  trip: TripInput,
  sources: readonly NormalisedSource[],
  options: GenerateItineraryOptions = {},
): Promise<ItineraryOutput> {
  const model = getOpenAIModel();
  const runGenerateText = options.generateTextFn ?? generateText;
  const timeoutMs = options.timeoutMs ?? GENERATION_TIMEOUT_MS;

  const system = buildItinerarySystemPrompt();
  const baseUserPrompt = buildItineraryUserPrompt(trip, sources);

  let lastValidationReason = "Invalid structured output.";

  for (let attempt = 0; attempt < 2; attempt++) {
    const prompt =
      attempt === 0
        ? baseUserPrompt
        : buildCorrectionPrompt(baseUserPrompt, lastValidationReason);

    let rawOutput: unknown;
    try {
      const result = await runGenerateText({
        model,
        output: Output.object({
          schema: itineraryOutputSchema,
        }),
        system,
        prompt,
        abortSignal: AbortSignal.timeout(timeoutMs),
      });
      rawOutput = result.output;
    } catch (err) {
      const classified = classifyProviderError(err);
      if (classified.code === "AI_OUTPUT_INVALID" && attempt === 0) {
        lastValidationReason = classified.message;
        continue;
      }
      throw classified;
    }

    const schemaCheck = itineraryOutputSchema.safeParse(rawOutput);
    if (!schemaCheck.success) {
      lastValidationReason =
        schemaCheck.error.issues[0]?.message ?? "Schema validation failed.";
      if (attempt === 0) continue;
      throw new AIGenerationError("AI_OUTPUT_INVALID", lastValidationReason);
    }

    const consistency = validateAndNormaliseItinerary(trip, schemaCheck.data);
    if (!consistency.valid) {
      lastValidationReason = consistency.reason;
      if (attempt === 0) continue;
      throw new AIGenerationError("AI_OUTPUT_INVALID", consistency.reason);
    }

    return verifySourceReferences(consistency.itinerary, sources);
  }

  throw new AIGenerationError("AI_OUTPUT_INVALID", lastValidationReason);
}

