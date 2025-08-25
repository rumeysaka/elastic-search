/* eslint-disable no-console */
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { Client } from "@elastic/elasticsearch";

const ES_NODE = process.env.ES_NODE!;
const ES_INDEX = process.env.ES_INDEX!;
const ES_API_KEY = process.env.ES_API_KEY!;
const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY!;

const es = new Client({
  node: ES_NODE,
  auth: { apiKey: ES_API_KEY },
  // @ts-ignore
  serverMode: "serverless",
});

type UnsplashPhoto = {
  id: string;
  alt_description: string | null;
  description: string | null;
  width: number;
  height: number;
  color: string | null;
  created_at: string;
  user: { name: string; links: { html: string } };
  links: { html: string };
  urls: { small: string; regular: string; full: string };
  tags?: { title?: string }[];
};

type Doc = {
  id: string;
  title?: string;
  text?: string;
  photographer?: string;
  unsplashUrl?: string;
  thumbnailUrl: string;
  previewUrl: string;
  width: number;
  height: number;
  color?: string;
  keywords?: string[];
  createdAt?: string;
};

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchUnsplash(
  q: string,
  page: number,
  perPage = 30
): Promise<UnsplashPhoto[]> {
  const url = new URL("https://api.unsplash.com/search/photos");
  url.searchParams.set("query", q);
  url.searchParams.set("page", String(page));
  url.searchParams.set("per_page", String(perPage));
  url.searchParams.set("orientation", "landscape");

  // basit retry/backoff (401/403/429/5xx için)
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, {
      headers: {
        Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`,
        "Accept-Version": "v1",
      },
    });
    if (res.ok) {
      const data = (await res.json()) as { results: UnsplashPhoto[] };
      return data.results ?? [];
    }
    const body = await res.text().catch(() => "");
    const status = res.status;
    console.warn(
      `Unsplash ${status} (q="${q}" page=${page}) – attempt ${
        attempt + 1
      } – ${body.slice(0, 120)}`
    );
    if (status === 401)
      throw new Error("Unsplash unauthorized – ACCESS KEY yanlış/eksik");
    if (status === 404) return [];
    // 429/5xx -> backoff
    await delay(500 * (attempt + 1));
  }
  throw new Error(
    `Unsplash fetch failed after retries (q="${q}", page=${page})`
  );
}

function toDoc(p: UnsplashPhoto): Doc {
  return {
    id: `unsplash-${p.id}`,
    title: p.description ?? p.alt_description ?? "Untitled",
    text:
      [p.description, p.alt_description].filter(Boolean).join(" • ") ||
      undefined,
    photographer: p.user?.name,
    unsplashUrl: p.links?.html ?? p.user?.links?.html,
    thumbnailUrl: p.urls.small,
    previewUrl: p.urls.regular ?? p.urls.full,
    width: p.width,
    height: p.height,
    color: p.color ?? undefined,
    keywords: (p.tags ?? [])
      .map((t) => (t.title || "").toLowerCase())
      .filter(Boolean),
    createdAt: p.created_at,
  };
}

async function main() {
  // Çoklu sorgu: ör. yarn tsx scripts/ingest-unsplash.ts "flower,mountain,city" 5 30
  const queriesArg =
    process.argv[2] ||
    "travel,nature,city,flower,portrait,forest,mountain,beach";
  const pages = Number(process.argv[3] || 5);
  const perPage = Number(process.argv[4] || 30);

  const queries = Array.from(
    new Set(
      queriesArg
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
  console.log(
    `Fetching queries=${queries.length} • pages=${pages} • perPage=${perPage}`
  );

  const info = await es.info();
  console.log("Elasticsearch:", info.name, info.cluster_name);

  const seen = new Set<string>();
  const docs: Doc[] = [];

  for (const q of queries) {
    console.log(`\n=== Query: "${q}" ===`);
    for (let page = 1; page <= pages; page++) {
      const batch = await fetchUnsplash(q, page, perPage);
      console.log(`page ${page}/${pages}: ${batch.length} photos`);
      for (const p of batch) {
        const d = toDoc(p);
        if (!seen.has(d.id)) {
          seen.add(d.id);
          docs.push(d);
        }
      }
      // küçük gecikme – rate-limit friendly
      await delay(150);
    }
  }

  console.log(`Indexing ${docs.length} docs into ${ES_INDEX}...`);
  const bulkRes = await es.helpers.bulk({
    index: ES_INDEX,
    datasource: docs,
    refreshOnCompletion: true,
    onDocument() {
      return { index: {} };
    },
    onDrop(doc) {
      console.warn("Dropped doc", doc);
    },
  });
  console.log("Bulk done:", { total: bulkRes.total, failed: bulkRes.failed });

  const count = await es.count({ index: ES_INDEX });
  console.log("Index count:", count.count);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
