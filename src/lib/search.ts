import type { estypes } from "@elastic/elasticsearch";

export type Cursor = Array<string | number>;

export function buildQuery({
  q,
}: {
  q?: string;
}): estypes.QueryDslQueryContainer {
  if (q?.trim()) {
    return {
      multi_match: {
        query: q.trim(),
        fields: ["title^3", "text^2", "photographer"],
        operator: "and",
      },
    };
  }
  return { match_all: {} };
}

// tip güvenli sort helper'ları
const by = (field: string, order: "asc" | "desc"): estypes.SortCombinations =>
  ({ [field]: { order, missing: "_last" } } as estypes.SortCombinations);

const byScore = (order: "asc" | "desc"): estypes.SortCombinations =>
  ({ _score: { order } } as estypes.SortCombinations);

export function sortSpec({
  preferDateSort,
}: {
  preferDateSort?: boolean;
}): estypes.Sort {
  return preferDateSort
    ? [by("createdAt", "desc"), by("id", "asc")]
    : [byScore("desc"), by("id", "asc")];
}

// _score sort varsa track_scores isteyelim
export function needsTrackScores(sort: estypes.Sort): boolean {
  const arr = Array.isArray(sort) ? sort : [sort];
  return arr.some(
    (s) => typeof s === "object" && s !== null && "_score" in (s as any)
  );
}
