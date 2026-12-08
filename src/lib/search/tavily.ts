import { z } from "zod";
import { buildSearchQueries } from "@/lib/planning/build-search-queries";
import type { NormalisedSource } from "@/lib/schemas/api-response";
import type { TripInput } from "@/lib/schemas/trip-input";
import {
  normaliseSearchResults,
  type RawTavilyResult,
} from "@/lib/search/normalise-results";
import { getTavilyEnv, ServerConfigError } from "@/lib/utils/env";

const TAVILY_SEARCH_ENDPOINT = "https://api.tavily.com/search";
const DEFAULT_TIMEOUT_MS = 9000;
const MAX_RESULTS_PER_QUERY = 4;

const tavilyResponseSchema = z.object({
  results: z.array(
    z.object({
      title: z.unknown().optional(),
      url: z.unknown().optional(),
      content: z.unknown().optional(),
    }),
  ),
});

export class TavilySearchError extends Error {
  readonly code: "SEARCH_PROVIDER_ERROR" | "RATE_LIMITED";

  constructor(
    code: "SEARCH_PROVIDER_ERROR" | "RATE_LIMITED",
    message: string,
  ) {
    super(message);
    this.name = "TavilySearchError";
    this.code = code;
  }
}

export interface SearchDestinationOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

async function executeSingleQuery(
  query: string,
  apiKey: string,
  fetchImpl: typeof fetch,
  timeoutMs: number,
): Promise<RawTavilyResult[]> {
  const response = await fetchImpl(TAVILY_SEARCH_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      search_depth: "basic",
      topic: "general",
      max_results: MAX_RESULTS_PER_QUERY,
      include_answer: false,
      include_raw_content: false,
      include_images: false,
      language: "en",
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (response.status === 429) {
    throw new TavilySearchError(
      "RATE_LIMITED",
      "Search provider rate limit reached.",
    );
  }

  if (!response.ok) {
    throw new TavilySearchError(
      "SEARCH_PROVIDER_ERROR",
      `Search provider returned HTTP ${response.status}.`,
    );
  }

  const json: unknown = await response.json();
  const parsed = tavilyResponseSchema.safeParse(json);
  if (!parsed.success) {
    throw new TavilySearchError(
      "SEARCH_PROVIDER_ERROR",
      "Search provider returned a malformed response.",
    );
  }

  return parsed.data.results;
}

/**
 * Executes bounded concurrent Tavily searches for destination, transport, and stay.
 * - Partial query failures are tolerated as long as at least one query succeeds.
 * - An empty result set from a successful response is valid (returns []).
 * - Total provider outage throws TavilySearchError (or RATE_LIMITED if all hit 429).
 */
export async function searchDestinationInfo(
  trip: TripInput,
  options: SearchDestinationOptions = {},
): Promise<NormalisedSource[]> {
  const { apiKey } = getTavilyEnv();
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const queries = buildSearchQueries(trip);

  const settled = await Promise.allSettled(
    queries.map((q) => executeSingleQuery(q.query, apiKey, fetchImpl, timeoutMs)),
  );

  const collectedResults: RawTavilyResult[] = [];
  let succeededCount = 0;
  let sawRateLimit = false;

  for (const outcome of settled) {
    if (outcome.status === "fulfilled") {
      succeededCount += 1;
      collectedResults.push(...outcome.value);
    } else if (
      outcome.reason instanceof TavilySearchError &&
      outcome.reason.code === "RATE_LIMITED"
    ) {
      sawRateLimit = true;
    } else if (outcome.reason instanceof ServerConfigError) {
      throw outcome.reason;
    }
  }

  if (succeededCount === 0) {
    if (sawRateLimit) {
      throw new TavilySearchError(
        "RATE_LIMITED",
        "Search provider rate limit reached.",
      );
    }
    throw new TavilySearchError(
      "SEARCH_PROVIDER_ERROR",
      "All destination search requests failed.",
    );
  }

  return normaliseSearchResults(collectedResults);
}

