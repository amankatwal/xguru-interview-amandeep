import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TripInput } from "@/lib/schemas/trip-input";
import { searchDestinationInfo, TavilySearchError } from "@/lib/search/tavily";

const sampleTrip: TripInput = {
  dateMode: "dates",
  startDate: "2028-01-15",
  endDate: "2028-01-18",
  origin: "Delhi, India",
  destination: "Jaipur, India",
  budget: 35000,
  currency: "INR",
  travellerCount: 2,
  interests: ["culture", "food"],
  travelPace: "balanced",
  accommodationPreference: "mid-range",
};

describe("Tavily search integration", () => {
  const originalKey = process.env.TAVILY_API_KEY;

  beforeEach(() => {
    process.env.TAVILY_API_KEY = "tvly-test-key";
  });

  afterEach(() => {
    process.env.TAVILY_API_KEY = originalKey;
  });

  it("sends Bearer auth header across 3 queries and normalises results", async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          results: [
            {
              title: "Rajasthan Tourism",
              url: "https://tourism.rajasthan.gov.in/jaipur",
              content: "Explore Amber Fort and City Palace.",
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const sources = await searchDestinationInfo(sampleTrip, {
      fetchImpl: mockFetch,
    });

    expect(mockFetch).toHaveBeenCalledTimes(3);
    const firstCallInit = mockFetch.mock.calls[0]?.[1];
    expect(firstCallInit?.headers).toMatchObject({
      Authorization: "Bearer tvly-test-key",
      "Content-Type": "application/json",
    });
    expect(sources).toHaveLength(1); // deduplicated URL
    expect(sources[0]?.id).toBe("source-1");
  });

  it("continues when one query fails but others succeed (partial failure)", async () => {
    const mockFetch = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new Error("Network timeout"))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            results: [
              {
                title: "IRCTC Trains",
                url: "https://irctc.co.in/jaipur",
                content: "Shatabdi Express runs daily.",
              },
            ],
          }),
          { status: 200 },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ results: [] }), { status: 200 }),
      );

    const sources = await searchDestinationInfo(sampleTrip, {
      fetchImpl: mockFetch,
    });
    expect(sources).toHaveLength(1);
    expect(sources[0]?.domain).toBe("irctc.co.in");
  });

  it("returns empty array when Tavily succeeds with no results", async () => {
    const mockFetch = vi.fn<typeof fetch>().mockImplementation(
      async () => new Response(JSON.stringify({ results: [] }), { status: 200 }),
    );

    const sources = await searchDestinationInfo(sampleTrip, {
      fetchImpl: mockFetch,
    });
    expect(sources).toEqual([]);
  });

  it("throws RATE_LIMITED on 429 across all queries and SEARCH_PROVIDER_ERROR on HTTP 500 or malformed JSON", async () => {
    const rateLimitedFetch = vi.fn<typeof fetch>().mockImplementation(
      async () => new Response("Too Many Requests", { status: 429 }),
    );
    await expect(
      searchDestinationInfo(sampleTrip, { fetchImpl: rateLimitedFetch }),
    ).rejects.toMatchObject({ code: "RATE_LIMITED" });

    const errorFetch = vi.fn<typeof fetch>().mockImplementation(
      async () => new Response("Server Error", { status: 500 }),
    );
    await expect(
      searchDestinationInfo(sampleTrip, { fetchImpl: errorFetch }),
    ).rejects.toBeInstanceOf(TavilySearchError);

    const malformedFetch = vi.fn<typeof fetch>().mockImplementation(
      async () => new Response(JSON.stringify({ unexpected: true }), { status: 200 }),
    );
    await expect(
      searchDestinationInfo(sampleTrip, { fetchImpl: malformedFetch }),
    ).rejects.toMatchObject({ code: "SEARCH_PROVIDER_ERROR" });
  });

  it("handles missing TAVILY_API_KEY cleanly", async () => {
    delete process.env.TAVILY_API_KEY;
    await expect(searchDestinationInfo(sampleTrip)).rejects.toThrow(
      /TAVILY_API_KEY/,
    );
  });
});

