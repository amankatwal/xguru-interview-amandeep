import type { NormalisedSource } from "@/lib/schemas/api-response";
import type {
  ConfidenceLevel,
  ItineraryOutput,
} from "@/lib/schemas/itinerary-output";

function sanitizeSourceIds(
  sourceIds: readonly string[],
  validIds: ReadonlySet<string>,
): string[] {
  const seen = new Set<string>();
  const cleaned: string[] = [];

  for (const rawId of sourceIds) {
    const id = rawId.trim();
    if (!id || !validIds.has(id) || seen.has(id)) continue;
    seen.add(id);
    cleaned.push(id);
  }

  return cleaned;
}

function resolveConfidence(
  confidence: ConfidenceLevel,
  verifiedSourceIds: readonly string[],
): ConfidenceLevel {
  if (confidence === "checked" && verifiedSourceIds.length === 0) {
    return "not_verified";
  }
  return confidence;
}

function verifyClaim<
  T extends { sourceIds: string[]; confidence: ConfidenceLevel },
>(item: T, validIds: ReadonlySet<string>): T {
  const sourceIds = sanitizeSourceIds(item.sourceIds, validIds);
  const confidence = resolveConfidence(item.confidence, sourceIds);
  return {
    ...item,
    sourceIds,
    confidence,
  };
}

/**
 * Verifies all sourceIds in an ItineraryOutput against the server's retrieved
 * NormalisedSource list. Drops unknown/duplicate IDs and downgrades 'checked'
 * claims with zero valid sources to 'not_verified'.
 */
export function verifySourceReferences(
  itinerary: ItineraryOutput,
  sources: readonly NormalisedSource[],
): ItineraryOutput {
  const validIds = new Set(sources.map((s) => s.id));

  return {
    ...itinerary,
    days: itinerary.days.map((day) => ({
      ...day,
      activities: day.activities.map((activity) =>
        verifyClaim(activity, validIds),
      ),
    })),
    accommodations: itinerary.accommodations.map((stay) =>
      verifyClaim(stay, validIds),
    ),
    transportation: {
      ...itinerary.transportation,
      recommendedIntercity: verifyClaim(
        itinerary.transportation.recommendedIntercity,
        validIds,
      ),
      localOptions: itinerary.transportation.localOptions.map((opt) =>
        verifyClaim(opt, validIds),
      ),
    },
    budgetEstimates: {
      transportation: verifyClaim(
        itinerary.budgetEstimates.transportation,
        validIds,
      ),
      accommodation: verifyClaim(
        itinerary.budgetEstimates.accommodation,
        validIds,
      ),
      food: verifyClaim(itinerary.budgetEstimates.food, validIds),
      activities: verifyClaim(itinerary.budgetEstimates.activities, validIds),
      miscellaneous: verifyClaim(
        itinerary.budgetEstimates.miscellaneous,
        validIds,
      ),
    },
    costSavingSuggestions: itinerary.costSavingSuggestions.map((item) => ({
      ...item,
      sourceIds: sanitizeSourceIds(item.sourceIds, validIds),
    })),
    travelTips: itinerary.travelTips.map((tip) => verifyClaim(tip, validIds)),
  };
}

