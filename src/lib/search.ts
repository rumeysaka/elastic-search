import { es, ES_INDEX } from "../lib/es";
import { FiltersNormalized, MediaDoc } from "../types/es";

export type Cursor = [number | string, string];  

function buildQuery(filters: FiltersNormalized) {
  const must: any[] = [];
  const filter: any[] = [];
  if (filters.q?.trim()) {
    must.push({
      multi_match: {
        query: filters.q.trim(),
        fields: ["title^3", "keywords^2", "photographer^2", "caption", "*"],
        operator: "and",
      },
    });
  }
  if (filters.databases?.length)
    filter.push({ terms: { db: filters.databases } });
  if (filters.startDate || filters.endDate) {
    filter.push({
      range: { date: { gte: filters.startDate, lte: filters.endDate } },
    });  
  }
  return { bool: { must, filter } };
}

function sortWithDate(sort: FiltersNormalized["sort"]) {
  const dir = sort === "oldest" ? "asc" : "desc";
  return [{ date: dir as any }, { _id: "asc" as const }];
}
function sortWithScore() {
  return [{ _score: "desc" as const }, { _id: "asc" as const }];
}

function toResult(h: any) {
  const items: MediaDoc[] = (h.hits as any[]).map((x) => ({
    id: x._source?.id ?? x._id,
    title: x._source?.title,
    photographer: x._source?.photographer,
    date: x._source?.date,
    thumbnailUrl: x._source?.thumbnailUrl,
    previewUrl: x._source?.previewUrl,
    db: x._source?.db,
    keywords: x._source?.keywords,
  }));
  const last = (h.hits as any[])[(h.hits as any[]).length - 1];
  const nextCursor: Cursor | null = last?.sort ?? null;
  return { items, nextCursor };
}

export async function searchWithCursor({
  filters,
  size,
  cursor,
}: {
  filters: FiltersNormalized;
  size: number;
  cursor?: Cursor | null;
}): Promise<{ items: MediaDoc[]; nextCursor: Cursor | null }> {
  let body: any = {
    query: buildQuery(filters),
    size,
    sort: sortWithDate(filters.sort ?? "newest"),
    _source: [
      "id",
      "title",
      "photographer",
      "date",
      "thumbnailUrl",
      "previewUrl",
      "db",
      "keywords",
    ],
  };
  if (cursor) body.search_after = cursor;

  try {
    const { hits } = await es.search({ index: ES_INDEX, body });
    return toResult(hits);
  } catch (e: any) {
    const msg = e?.message || "";
    if (!/No mapping found for \[date\] in order to sort on/.test(msg)) throw e;

    body = {
      query: buildQuery(filters),
      size,
      sort: sortWithScore(),
      track_scores: true,
      _source: [
        "id",
        "title",
        "photographer",
        "date",
        "thumbnailUrl",
        "previewUrl",
        "db",
        "keywords",
      ],
    };
    if (cursor) body.search_after = cursor;

    const { hits } = await es.search({ index: ES_INDEX, body });
    return toResult(hits);
  }
}
