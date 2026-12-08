import { describe, expect, it } from "vitest";
import { normaliseSearchResults } from "@/lib/search/normalise-results";

describe("normaliseSearchResults", () => {
  it("normalises valid URLs, strips www, deduplicates, and assigns app IDs", () => {
    const res = normaliseSearchResults(
      [
        {
          title: "  Jaipur Guide  ",
          url: "https://www.tourism.rajasthan.gov.in/jaipur",
          content: "  Amber Fort   and   City Palace  ",
        },
        {
          title: "Duplicate URL",
          url: "https://www.tourism.rajasthan.gov.in/jaipur",
          content: "Should be skipped",
        },
        {
          title: "Invalid URL",
          url: "not-a-url",
          content: "Skip",
        },
        {
          title: "Unsafe Scheme",
          url: "javascript:alert(1)",
          content: "Skip",
        },
        {
          title: "",
          url: "http://example.org/stay",
          content: "",
        },
      ],
      { retrievedAt: "2026-12-08T10:00:00.000Z" },
    );

    expect(res).toHaveLength(2);
    expect(res[0]).toEqual({
      id: "source-1",
      title: "Jaipur Guide",
      url: "https://www.tourism.rajasthan.gov.in/jaipur",
      domain: "tourism.rajasthan.gov.in",
      excerpt: "Amber Fort and City Palace",
      retrievedAt: "2026-12-08T10:00:00.000Z",
    });
    expect(res[1]?.id).toBe("source-2");
    expect(res[1]?.title).toBe("example.org");
    expect(res[1]?.excerpt).toBe("Public travel reference from search results.");
  });

  it("enforces excerpt length and source count limits", () => {
    const longContent = "x".repeat(500);
    const items = Array.from({ length: 15 }, (_, i) => ({
      title: `Source ${i}`,
      url: `https://example.com/${i}`,
      content: longContent,
    }));

    const res = normaliseSearchResults(items, {
      maxSources: 5,
      maxExcerptLength: 100,
    });

    expect(res).toHaveLength(5);
    expect(res[0]?.excerpt.length).toBeLessThanOrEqual(100);
    expect(res[0]?.excerpt.endsWith("…")).toBe(true);
  });
});

