const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

interface CalendarParts {
  year: number;
  month: number;
  day: number;
}

function parseISODateParts(value: string): CalendarParts | null {
  const match = ISO_DATE_REGEX.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

function toUTCTimestamp(parts: CalendarParts): number {
  return Date.UTC(parts.year, parts.month - 1, parts.day);
}

function formatUTCTimestampToISO(timestamp: number): string {
  const d = new Date(timestamp);
  const year = String(d.getUTCFullYear()).padStart(4, "0");
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Validates that a string is a real YYYY-MM-DD calendar date.
 */
export function isValidISODate(value: string): boolean {
  return parseISODateParts(value) !== null;
}

/**
 * Returns today's calendar date as YYYY-MM-DD using local calendar fields.
 */
export function getTodayISODate(now: Date = new Date()): string {
  const year = String(now.getFullYear()).padStart(4, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Compares two valid YYYY-MM-DD dates.
 * Returns -1 if a < b, 0 if equal, 1 if a > b.
 * Throws if either input is not a valid calendar date.
 */
export function compareISODate(a: string, b: string): -1 | 0 | 1 {
  const partsA = parseISODateParts(a);
  const partsB = parseISODateParts(b);
  if (!partsA || !partsB) {
    throw new Error("Invalid ISO date passed to compareISODate.");
  }

  const tsA = toUTCTimestamp(partsA);
  const tsB = toUTCTimestamp(partsB);
  if (tsA < tsB) return -1;
  if (tsA > tsB) return 1;
  return 0;
}

/**
 * Computes inclusive itinerary day count between startDate and endDate.
 * Example: 2027-01-15 to 2027-01-18 => 4 days.
 * Returns null if either date is invalid or endDate precedes startDate.
 */
export function getTripDayCount(
  startDate: string,
  endDate: string,
): number | null {
  const partsA = parseISODateParts(startDate);
  const partsB = parseISODateParts(endDate);
  if (!partsA || !partsB) return null;

  const diffMs = toUTCTimestamp(partsB) - toUTCTimestamp(partsA);
  if (diffMs < 0) return null;

  return Math.round(diffMs / MS_PER_DAY) + 1;
}

/**
 * Adds an integer number of days to a valid YYYY-MM-DD date.
 * Returns null if the input date is invalid or days is not an integer.
 */
export function addDaysToISODate(
  dateStr: string,
  days: number,
): string | null {
  if (!Number.isInteger(days)) return null;
  const parts = parseISODateParts(dateStr);
  if (!parts) return null;

  const targetTs = toUTCTimestamp(parts) + days * MS_PER_DAY;
  return formatUTCTimestampToISO(targetTs);
}

/**
 * Generates an inclusive list of YYYY-MM-DD dates for a trip starting on startDate.
 * Returns null if startDate is invalid or durationDays is not a positive integer.
 */
export function getTripDateRange(
  startDate: string,
  durationDays: number,
): string[] | null {
  if (!Number.isInteger(durationDays) || durationDays < 1) return null;
  const parts = parseISODateParts(startDate);
  if (!parts) return null;

  const startTs = toUTCTimestamp(parts);
  const dates: string[] = [];
  for (let i = 0; i < durationDays; i++) {
    dates.push(formatUTCTimestampToISO(startTs + i * MS_PER_DAY));
  }
  return dates;
}

/**
 * Formats a YYYY-MM-DD calendar date safely in UTC without local timezone drift.
 */
export function formatTripDate(
  dateStr: string,
  options?: { includeWeekday?: boolean },
): string | null {
  const parts = parseISODateParts(dateStr);
  if (!parts) return null;

  const utcDate = new Date(toUTCTimestamp(parts));
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: options?.includeWeekday ? "short" : undefined,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(utcDate);
}

/**
 * Formats a start..end date range cleanly (e.g. "15 Jan – 18 Jan 2027").
 */
export function formatDateRange(
  startDate: string,
  endDate: string,
): string | null {
  const partsA = parseISODateParts(startDate);
  const partsB = parseISODateParts(endDate);
  if (!partsA || !partsB) return null;
  if (toUTCTimestamp(partsB) < toUTCTimestamp(partsA)) return null;

  const dateA = new Date(toUTCTimestamp(partsA));
  const dateB = new Date(toUTCTimestamp(partsB));

  const endFormatted = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dateB);

  if (partsA.year === partsB.year) {
    if (partsA.month === partsB.month && partsA.day === partsB.day) {
      return endFormatted;
    }
    const startWithoutYear = new Intl.DateTimeFormat("en-GB", {
      timeZone: "UTC",
      day: "numeric",
      month: "short",
    }).format(dateA);
    return `${startWithoutYear} – ${endFormatted}`;
  }

  const startFormatted = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dateA);
  return `${startFormatted} – ${endFormatted}`;
}

