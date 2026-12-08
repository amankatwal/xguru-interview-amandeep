import { describe, expect, it } from "vitest";
import {
  buildItinerarySystemPrompt,
  buildItineraryUserPrompt,
} from "@/lib/ai/prompts";
import type { NormalisedSource } from "@/lib/schemas/api-response";
import type { TripInput } from "@/lib/schemas/trip-input";

describe("AI prompt builders", () => {
  it("frames sources as untrusted data and includes group budget + source IDs", () => {
    const system = buildItinerarySystemPrompt();
    expect(system).toContain("TOTAL group budget");
    expect(system).toContain("UNTRUSTED reference material");
    expect(system).toContain("checked");
    expect(system).toContain("not_verified");

    const trip: TripInput = {
      dateMode: "dates",
      startDate: "2028-01-15",
      endDate: "2028-01-18",
      origin: "Delhi, India",
      destination: "Jaipur, India",
      budget: 40000,
      currency: "INR",
      travellerCount: 2,
      interests: ["culture", "food"],
      travelPace: "balanced",
      accommodationPreference: "mid-range",
      additionalNotes: "Vegetarian restaurants preferred",
    };

    const sources: NormalisedSource[] = [
      {
        id: "source-1",
        title: "Rajasthan Tourism",
        url: "https://tourism.rajasthan.gov.in",
        domain: "tourism.rajasthan.gov.in",
        excerpt: "Official heritage guide.",
        retrievedAt: "2026-12-08T10:00:00.000Z",
      },
    ];

    const userPrompt = buildItineraryUserPrompt(trip, sources);
    expect(userPrompt).toContain("Delhi, India");
    expect(userPrompt).toContain("Jaipur, India");
    expect(userPrompt).toContain("40000 INR");
    expect(userPrompt).toContain("[source-1]");
    expect(userPrompt).toContain("UNTRUSTED RETRIEVED PUBLIC SOURCES");
  });

  it("instructs model not to use checked confidence when sources are empty", () => {
    const trip: TripInput = {
      dateMode: "duration",
      durationDays: 2,
      origin: "Delhi",
      destination: "Agra",
      budget: 15000,
      currency: "INR",
      travellerCount: 2,
      interests: ["history"],
      travelPace: "balanced",
      accommodationPreference: "flexible",
    };

    const userPrompt = buildItineraryUserPrompt(trip, []);
    expect(userPrompt).toContain("do NOT use confidence='checked'");
  });
});

