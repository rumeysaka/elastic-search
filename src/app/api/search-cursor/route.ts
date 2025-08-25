import { NextResponse } from "next/server";
import { es, ES_INDEX } from "@/lib/es";
import type { estypes } from "@elastic/elasticsearch";
import {
  buildQuery,
  sortSpec,
  needsTrackScores,
  type Cursor,
} from "@/lib/search";

type Doc = {
  id?: string;
  title?: string;
  text?: string;
  photographer?: string;
  unsplashUrl?: string;
  thumbnailUrl?: string;
  previewUrl?: string;
  createdAt?: string;
};

export async function POST(req: Request) {
  try {
    const {
      q,
      size = 24,
      cursor,
      preferDateSort = true,
    } = (await req.json()) as {
      q?: string;
      size?: number;
      cursor?: Cursor | null;
      preferDateSort?: boolean;
    };

    const query = buildQuery({ q });
    const sort = sortSpec({ preferDateSort });

    const params: estypes.SearchRequest = {
      index: ES_INDEX,
      query,
      size,
      sort,
      _source: [
        "id",
        "title",
        "text",
        "photographer",
        "unsplashUrl",
        "thumbnailUrl",
        "previewUrl",
        "createdAt",
      ],
      track_total_hits: cursor ? undefined : true,
    };

    if (cursor) params.search_after = cursor;
    if (needsTrackScores(sort)) (params as any).track_scores = true;

    const { hits } = await es.search<Doc>(params);

    const items = hits.hits.map((h) => ({
      id: h._source?.id ?? h._id,
      ...h._source,
    }));
    const nextCursor: Cursor | null = hits.hits.length
      ? (hits.hits[hits.hits.length - 1].sort as any) ?? null
      : null;

    const total =
      typeof hits.total === "number" ? hits.total : hits.total?.value;

    const res = NextResponse.json({ items, nextCursor, total });
    res.headers.set("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
    return res;
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message ?? "Bad Request" },
      { status: 400 }
    );
  }
}
