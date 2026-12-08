import { describe, expect, it } from "vitest";
import {
  formatCurrency,
  getCurrencySymbol,
  isSupportedCurrency,
} from "@/lib/utils/currency";

describe("currency utilities", () => {
  it("formats INR amounts with Indian grouping and symbol", () => {
    expect(formatCurrency(12500, "INR")).toBe("₹12,500");
    expect(formatCurrency(150000, "INR")).toBe("₹1,50,000");
  });

  it("formats decimal and zero values consistently", () => {
    expect(formatCurrency(1250.5, "INR")).toBe("₹1,250.50");
    expect(formatCurrency(0, "INR")).toBe("₹0");
    expect(formatCurrency(49.95, "USD")).toBe("$49.95");
  });

  it("handles invalid currency codes and non-finite numbers safely", () => {
    expect(isSupportedCurrency("INR")).toBe(true);
    expect(isSupportedCurrency("JPY")).toBe(false);
    expect(getCurrencySymbol("XYZ")).toBe("₹");
    expect(formatCurrency(1000, "INVALID")).toBe("₹1,000");
    expect(formatCurrency(Number.NaN, "INR")).toBe("₹—");
  });
});

