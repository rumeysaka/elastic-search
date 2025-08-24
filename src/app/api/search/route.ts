import { NextResponse } from "next/server";
import { es, ES_INDEX } from "@/lib/es";
import type { estypes } from "@elastic/elasticsearch";

type Doc = {
  id?: string;
  title?: string;
  text?: string;
  photographer?: string;
  unsplashUrl?: string;
  thumbnailUrl?: string;
  previewUrl?: string;
  width?: number;
  height?: number;
  keywords?: string[];
  createdAt?: string;
};

function getTotal(t: number | estypes.SearchTotalHits | undefined, fb = 0) {
  if (typeof t === "number") return t;
  if (t && typeof t === "object") return t.value;
  return fb;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") ?? undefined;
  const size = Math.min(Math.max(Number(searchParams.get("size") || 24), 1), 100);
  const from = Math.max(Number(searchParams.get("from") || 0), 0);

  const query: estypes.QueryDslQueryContainer =
    q?.trim()
      ? { multi_match: { query: q.trim(), fields: ["title^3","text^2","keywords","photographer"] } }
      : { match_all: {} };

  const { hits } = await es.search<Doc>({
    index: ES_INDEX,
    query,
    from,
    size,
    track_total_hits: true,
    _source: ["id","title","text","photographer","unsplashUrl","thumbnailUrl","previewUrl","width","height","keywords","createdAt"],
  });

  const items = hits.hits.map(h => ({
    id: h._source?.id ?? h._id,
    ...h._source,
  }));

  const total = getTotal(hits.total, items.length);

  const res = NextResponse.json({ items, total });
  res.headers.set("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  return res;
}
