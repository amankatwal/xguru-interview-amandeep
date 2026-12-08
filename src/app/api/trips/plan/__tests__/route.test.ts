import { beforeEach, describe, expect, it, vi } from "vitest";
import { AIGenerationError } from "@/lib/ai/generate-itinerary";
import type { NormalisedSource } from "@/lib/schemas/api-response";
import type { ItineraryOutput } from "@/lib/schemas/itinerary-output";
import { TavilySearchError } from "@/lib/search/tavily";

const mockSearchDestinationInfo = vi.fn();
const mockGenerateStructuredItinerary = vi.fn();

vi.mock("@/lib/search/tavily", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/search/tavily")>();
  return {
    ...actual,
    searchDestinationInfo: (...args: unknown[]) =>
      mockSearchDestinationInfo(...args),
  };
});

vi.mock("@/lib/ai/generate-itinerary", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/ai/generate-itinerary")>();
  return {
    ...actual,
    generateStructuredItinerary: (...args: unknown[]) =>
      mockGenerateStructuredItinerary(...args),
  };
});

import { POST } from "@/app/api/trips/plan/route";

const validPayload = {
  dateMode: "dates",
  startDate: "2028-01-15",
  endDate: "2028-01-16",
  origin: "Delhi, India",
  destination: "Jaipur, India",
  budget: 25000,
  currency: "INR",
  travellerCount: 2,
  interests: ["culture"],
  travelPace: "balanced",
  accommodationPreference: "mid-range",
};

const mockSources: NormalisedSource[] = [
  {
    id: "source-1",
    title: "Rajasthan Tourism",
    url: "https://tourism.rajasthan.gov.in",
    domain: "tourism.rajasthan.gov.in",
    excerpt: "Jaipur monument hours.",
    retrievedAt: "2026-12-08T10:00:00.000Z",
  },
];

const mockItinerary: ItineraryOutput = {
  overview: {
    tripTitle: "Jaipur 2-Day Escape",
    summary: "A focused 2-day heritage trip.",
    destination: "Jaipur, India",
    origin: "Delhi, India",
    durationDays: 2,
    travellerCount: 2,
  },
  days: [
    {
      dayNumber: 1,
      date: "2028-01-15",
      title: "Old City",
      summary: "City Palace",
      activities: [
        {
          title: "City Palace",
          description: "Courtyards",
          location: "Old City",
          timeOfDay: "morning",
          estimatedDuration: "2h",
          estimatedCost: 600,
          currency: "INR",
          confidence: "checked",
          sourceIds: ["source-1"],
        },
      ],
    },
    {
      dayNumber: 2,
      date: "2028-01-16",
      title: "Amber Fort",
      summary: "Fort visit",
      activities: [
        {
          title: "Amber Fort",
          description: "Morning tour",
          location: "Amer",
          timeOfDay: "morning",
          estimatedDuration: "2.5h",
          estimatedCost: 200,
          currency: "INR",
          confidence: "estimate",
          sourceIds: [],
        },
      ],
    },
  ],
  accommodations: [
    {
      name: "Alsisar Haveli",
      area: "Sansar Chandra Road",
      description: "Heritage haveli",
      estimatedPrice: 5000,
      currency: "INR",
      availabilityNote: "Availability not verified.",
      confidence: "estimate",
      sourceIds: [],
    },
  ],
  transportation: {
    recommendedIntercity: {
      mode: "Train",
      description: "Shatabdi Express",
      estimatedDuration: "4h 35m",
      estimatedCost: 3600,
      currency: "INR",
      confidence: "estimate",
      sourceIds: [],
    },
    localOptions: [
      {
        mode: "Auto",
        description: "Local hops",
        estimatedCost: 1200,
        currency: "INR",
        confidence: "estimate",
        sourceIds: [],
      },
    ],
    caveats: [],
  },
  budgetEstimates: {
    transportation: {
      amount: 4800,
      currency: "INR",
      confidence: "estimate",
      explanation: "Train and autos",
      sourceIds: [],
    },
    accommodation: {
      amount: 5000,
      currency: "INR",
      confidence: "estimate",
      explanation: "One night",
      sourceIds: [],
    },
    food: {
      amount: 3000,
      currency: "INR",
      confidence: "estimate",
      explanation: "Meals",
      sourceIds: [],
    },
    activities: {
      amount: 800,
      currency: "INR",
      confidence: "estimate",
      explanation: "Tickets",
      sourceIds: ["source-1"],
    },
    miscellaneous: {
      amount: 1000,
      currency: "INR",
      confidence: "estimate",
      explanation: "Misc",
      sourceIds: [],
    },
  },
  costSavingSuggestions: [],
  travelTips: [
    {
      title: "Start early",
      description: "Arrive at 8 AM.",
      category: "Timing",
      confidence: "checked",
      sourceIds: ["source-1"],
    },
  ],
};

function makeJsonRequest(body: string, headers: Record<string, string> = {}) {
  return new Request("http://localhost:3000/api/trips/plan", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body,
  });
}

describe("POST /api/trips/plan", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 with validated plan and deterministic budget summary", async () => {
    mockSearchDestinationInfo.mockResolvedValue(mockSources);
    mockGenerateStructuredItinerary.mockResolvedValue(mockItinerary);

    const res = await POST(makeJsonRequest(JSON.stringify(validPayload)));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store, max-age=0");

    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.budgetSummary.knownSubtotal).toBe(14600);
    expect(json.data.budgetSummary.estimatedTotal).toBe(14600);
    expect(json.data.sources).toHaveLength(1);
  });

  it("supports empty search result set cleanly", async () => {
    mockSearchDestinationInfo.mockResolvedValue([]);
    mockGenerateStructuredItinerary.mockResolvedValue(mockItinerary);

    const res = await POST(makeJsonRequest(JSON.stringify(validPayload)));
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.sources).toEqual([]);
  });

  it("rejects invalid JSON with 400 without calling external providers", async () => {
    const res = await POST(makeJsonRequest("{invalid-json"));
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.success).toBe(false);
    expect(json.error.code).toBe("INVALID_JSON");
    expect(mockSearchDestinationInfo).not.toHaveBeenCalled();
    expect(mockGenerateStructuredItinerary).not.toHaveBeenCalled();
  });

  it("rejects oversized requests with 413", async () => {
    const huge = JSON.stringify({
      ...validPayload,
      additionalNotes: "x".repeat(20_000),
    });
    const res = await POST(makeJsonRequest(huge));
    expect(res.status).toBe(413);
    const json = await res.json();
    expect(json.error.code).toBe("REQUEST_TOO_LARGE");
    expect(mockSearchDestinationInfo).not.toHaveBeenCalled();
  });

  it("returns 400 VALIDATION_ERROR without calling Tavily or OpenAI", async () => {
    const res = await POST(
      makeJsonRequest(JSON.stringify({ ...validPayload, destination: "" })),
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error.code).toBe("VALIDATION_ERROR");
    expect(json.error.fieldErrors.destination?.length).toBeGreaterThan(0);
    expect(mockSearchDestinationInfo).not.toHaveBeenCalled();
    expect(mockGenerateStructuredItinerary).not.toHaveBeenCalled();
  });

  it("maps Tavily and OpenAI failures to safe error envelopes without leaking secrets", async () => {
    mockSearchDestinationInfo.mockRejectedValue(
      new TavilySearchError("SEARCH_PROVIDER_ERROR", "Secret tvly-123 failed"),
    );

    const searchFail = await POST(
      makeJsonRequest(JSON.stringify(validPayload)),
    );
    expect(searchFail.status).toBe(502);
    const searchJson = await searchFail.json();
    expect(searchJson.error.code).toBe("SEARCH_PROVIDER_ERROR");
    expect(JSON.stringify(searchJson)).not.toContain("tvly-123");

    mockSearchDestinationInfo.mockResolvedValue(mockSources);
    mockGenerateStructuredItinerary.mockRejectedValue(
      new AIGenerationError("AI_OUTPUT_INVALID", "Bad schema"),
    );

    const aiFail = await POST(makeJsonRequest(JSON.stringify(validPayload)));
    expect(aiFail.status).toBe(422);
    const aiJson = await aiFail.json();
    expect(aiJson.error.code).toBe("AI_OUTPUT_INVALID");
  });
});

