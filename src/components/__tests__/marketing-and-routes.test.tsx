// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import MarketingHomePage from "@/app/page";
import PlannerPage from "@/app/planner/page";
import { useTripPlannerStore } from "@/stores/trip-planner-store";

beforeAll(() => {
  if (typeof globalThis.IntersectionObserver === "undefined") {
    globalThis.IntersectionObserver = class IntersectionObserver {
      readonly root = null;
      readonly rootMargin = "";
      readonly thresholds = [];
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    };
  }
});

describe("Marketing homepage (/) and Planner route (/planner)", () => {
  beforeEach(() => {
    useTripPlannerStore.getState().resetPlanner();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the marketing homepage at / with all required sections and valid links", () => {
    const { container } = render(<MarketingHomePage />);

    expect(
      screen.getByRole("heading", {
        name: /Your next adventure, thoughtfully planned\./i,
      }),
    ).toBeTruthy();
    expect(container.querySelector("#explore")).toBeTruthy();
    expect(container.querySelector("#how-it-works")).toBeTruthy();
    expect(container.querySelector("#about")).toBeTruthy();
    // Should not embed the full trip form on /
    expect(container.querySelector("#planner-form")).toBeNull();

    // Verify navigation destinations
    const allLinks = Array.from(container.querySelectorAll("a"));
    const hrefs = allLinks.map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/");
    expect(hrefs).toContain("/#explore");
    expect(hrefs).toContain("/#how-it-works");
    expect(hrefs).toContain("/#about");
    expect(hrefs).toContain("/planner#planner-form");
    expect(hrefs).not.toContain("#");
  });

  it("renders the existing Tripwise planner at /planner with #planner-form and homepage nav links", () => {
    const { container } = render(<PlannerPage />);

    expect(container.querySelector("#planner-form")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /Create My Trip Plan/i }),
    ).toBeTruthy();

    const headerLinks = Array.from(
      container.querySelectorAll("header a"),
    ).map((a) => a.getAttribute("href"));
    expect(headerLinks).toContain("/");
    expect(headerLinks).toContain("/#explore");
    expect(headerLinks).toContain("/#how-it-works");
    expect(headerLinks).toContain("/#about");
    expect(headerLinks).toContain("/planner#planner-form");
    expect(headerLinks).not.toContain("#");
  });
});

