import {
  CURRENCY_CONFIG,
  DEFAULT_CURRENCY,
  SUPPORTED_CURRENCY_CODES,
  type SupportedCurrency,
} from "@/lib/utils/constants";

/**
 * Type guard checking whether a string is one of the supported currency codes.
 */
export function isSupportedCurrency(code: string): code is SupportedCurrency {
  return (SUPPORTED_CURRENCY_CODES as readonly string[]).includes(code);
}

/**
 * Returns the display symbol for a supported currency, falling back safely to INR.
 */
export function getCurrencySymbol(code: string): string {
  const safeCode = isSupportedCurrency(code) ? code : DEFAULT_CURRENCY;
  return CURRENCY_CONFIG[safeCode].symbol;
}

/**
 * Formats a numeric amount using Intl.NumberFormat with the currency's locale.
 * Safely falls back to INR when an unsupported currency code is passed, and
 * returns a safe placeholder for non-finite numbers.
 */
export function formatCurrency(
  amount: number,
  currency: string = DEFAULT_CURRENCY,
  options?: { maximumFractionDigits?: number },
): string {
  const safeCurrency = isSupportedCurrency(currency)
    ? currency
    : DEFAULT_CURRENCY;
  const { locale } = CURRENCY_CONFIG[safeCurrency];

  if (!Number.isFinite(amount)) {
    return `${CURRENCY_CONFIG[safeCurrency].symbol}—`;
  }

  const isWhole = Number.isInteger(amount);
  const maxDigits = options?.maximumFractionDigits ?? (isWhole ? 0 : 2);
  const minDigits = isWhole ? 0 : Math.min(2, maxDigits);

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: safeCurrency,
    minimumFractionDigits: minDigits,
    maximumFractionDigits: maxDigits,
  }).format(amount);
}

