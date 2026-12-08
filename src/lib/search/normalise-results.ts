import type { NormalisedSource } from "@/lib/schemas/api-response";

export interface RawTavilyResult {
  title?: unknown;
  url?: unknown;
  content?: unknown;
}

export interface NormaliseOptions {
  maxSources?: number;
  maxExcerptLength?: number;
  retrievedAt?: string;
}

const DEFAULT_MAX_SOURCES = 12;
const DEFAULT_MAX_EXCERPT_LENGTH = 380;

function parseSafeHttpUrl(rawUrl: unknown): { url: string; domain: string } | null {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    const domain = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    if (!domain) return null;
    return { url: parsed.toString(), domain };
  } catch {
    return null;
  }
}

function truncateText(text: string, maxLength: number): string {
  const collapsed = text.replace(/\s+/g, " ").trim();
  if (collapsed.length <= maxLength) return collapsed;
  return `${collapsed.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

/**
 * Normalises raw Tavily search hits into validated, deduplicated,
 * application-ID-indexed NormalisedSource records.
 */
export function normaliseSearchResults(
  rawResults: readonly RawTavilyResult[],
  options: NormaliseOptions = {},
): NormalisedSource[] {
  const maxSources = options.maxSources ?? DEFAULT_MAX_SOURCES;
  const maxExcerptLength =
    options.maxExcerptLength ?? DEFAULT_MAX_EXCERPT_LENGTH;
  const retrievedAt = options.retrievedAt ?? new Date().toISOString();

  const seenUrls = new Set<string>();
  const normalised: NormalisedSource[] = [];

  for (const item of rawResults) {
    if (normalised.length >= maxSources) break;
    if (!item || typeof item !== "object") continue;

    const urlInfo = parseSafeHttpUrl(item.url);
    if (!urlInfo) continue;

    const dedupeKey = urlInfo.url.toLowerCase();
    if (seenUrls.has(dedupeKey)) continue;

    const rawTitle = typeof item.title === "string" ? item.title.trim() : "";
    const title = rawTitle ? truncateText(rawTitle, 160) : urlInfo.domain;

    const rawContent =
      typeof item.content === "string" ? item.content.trim() : "";
    const excerpt = rawContent
      ? truncateText(rawContent, maxExcerptLength)
      : "Public travel reference from search results.";

    seenUrls.add(dedupeKey);
    normalised.push({
      id: `source-${normalised.length + 1}`,
      title,
      url: urlInfo.url,
      domain: urlInfo.domain,
      excerpt,
      retrievedAt,
    });
  }

  return normalised;
}

