import { describe, expect, it } from "vitest";
import {
  addDaysToISODate,
  compareISODate,
  formatDateRange,
  formatTripDate,
  getTripDateRange,
  getTripDayCount,
  isValidISODate,
} from "@/lib/utils/dates";

describe("date utilities", () => {
  it("validates real calendar dates and rejects invalid ones", () => {
    expect(isValidISODate("2027-01-15")).toBe(true);
    expect(isValidISODate("2028-02-29")).toBe(true); // leap year
    expect(isValidISODate("2027-02-29")).toBe(false); // non-leap year
    expect(isValidISODate("2027-04-31")).toBe(false);
    expect(isValidISODate("2027-13-01")).toBe(false);
    expect(isValidISODate("15-01-2027")).toBe(false);
    expect(isValidISODate("")).toBe(false);
  });

  it("compares ISO dates deterministically", () => {
    expect(compareISODate("2027-01-15", "2027-01-18")).toBe(-1);
    expect(compareISODate("2027-01-15", "2027-01-15")).toBe(0);
    expect(compareISODate("2027-01-18", "2027-01-15")).toBe(1);
    expect(() => compareISODate("2027-02-30", "2027-03-01")).toThrow();
  });

  it("calculates inclusive trip day count across month, year, and leap boundaries", () => {
    expect(getTripDayCount("2027-01-15", "2027-01-18")).toBe(4);
    expect(getTripDayCount("2027-01-15", "2027-01-15")).toBe(1);
    expect(getTripDayCount("2027-01-30", "2027-02-02")).toBe(4);
    expect(getTripDayCount("2027-12-30", "2028-01-02")).toBe(4);
    expect(getTripDayCount("2028-02-28", "2028-03-01")).toBe(3); // includes Feb 29
    expect(getTripDayCount("2027-01-18", "2027-01-15")).toBeNull();
    expect(getTripDayCount("2027-02-29", "2027-03-01")).toBeNull();
  });

  it("adds days and generates ranges without timezone drift", () => {
    expect(addDaysToISODate("2027-12-30", 3)).toBe("2028-01-02");
    expect(addDaysToISODate("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDaysToISODate("invalid", 1)).toBeNull();

    expect(getTripDateRange("2027-01-30", 3)).toEqual([
      "2027-01-30",
      "2027-01-31",
      "2027-02-01",
    ]);
    expect(getTripDateRange("2027-01-30", 0)).toBeNull();
  });

  it("formats single dates and date ranges cleanly", () => {
    expect(formatTripDate("2027-01-15")).toBe("15 Jan 2027");
    expect(formatTripDate("2027-01-15", { includeWeekday: true })).toBe(
      "Fri, 15 Jan 2027",
    );
    expect(formatTripDate("2027-02-30")).toBeNull();

    expect(formatDateRange("2027-01-15", "2027-01-18")).toBe(
      "15 Jan – 18 Jan 2027",
    );
    expect(formatDateRange("2027-12-30", "2028-01-02")).toBe(
      "30 Dec 2027 – 2 Jan 2028",
    );
    expect(formatDateRange("2027-01-15", "2027-01-15")).toBe("15 Jan 2027");
    expect(formatDateRange("2027-01-18", "2027-01-15")).toBeNull();
  });
});

