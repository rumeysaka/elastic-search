/* eslint-disable no-console */
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { Client } from "@elastic/elasticsearch";

// ---- ENV ----
const ES_NODE = process.env.ES_NODE?.trim();
const ES_INDEX = process.env.ES_INDEX?.trim();
const ES_API_KEY = process.env.ES_API_KEY?.trim();
const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY?.trim();

if (!ES_NODE) throw new Error("Missing ES_NODE in .env.local");
if (!ES_INDEX) throw new Error("Missing ES_INDEX in .env.local");
if (!ES_API_KEY) throw new Error("Missing ES_API_KEY in .env.local");
if (!UNSPLASH_ACCESS_KEY) throw new Error("Missing UNSPLASH_ACCESS_KEY in .env.local");

console.log("[unsplash key prefix]", UNSPLASH_ACCESS_KEY.slice(0, 6));

// ---- ES CLIENT ----
const es = new Client({
  node: ES_NODE,
  auth: { apiKey: ES_API_KEY },     // tek string key
  // serverless kullanıyorsan bazı sürümlerde gerekli:
  // @ts-ignore
  serverMode: "serverless",
});

// ---- TYPES ----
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

// ---- HELPERS ----
async function fetchUnsplash(q: string, page: number, perPage = 30): Promise<UnsplashPhoto[]> {
  const url = new URL("https://api.unsplash.com/search/photos");
  url.searchParams.set("query", q);
  url.searchParams.set("page", String(page));
  url.searchParams.set("per_page", String(perPage));
  url.searchParams.set("orientation", "landscape");

  const res = await fetch(url, {
    headers: {
      Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`,
      "Accept-Version": "v1",
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    console.error("Unsplash error =>", res.status, res.statusText, text);
    throw new Error(`Unsplash error ${res.status}`);
  }
  const data = (await res.json()) as { results: UnsplashPhoto[] };
  return data.results ?? [];
}

function toDoc(p: UnsplashPhoto): Doc {
  return {
    id: `unsplash-${p.id}`,
    title: p.description ?? p.alt_description ?? "Untitled",
    text: [p.description, p.alt_description].filter(Boolean).join(" • ") || undefined,
    photographer: p.user?.name,
    unsplashUrl: p.links?.html ?? p.user?.links?.html,
    thumbnailUrl: p.urls.small,
    previewUrl: p.urls.regular ?? p.urls.full,
    width: p.width,
    height: p.height,
    color: p.color ?? undefined,
    keywords: (p.tags ?? []).map((t) => t.title!).filter(Boolean),
    createdAt: p.created_at,
  };
}

// ---- MAIN ----
async function main() {
  const query = process.argv[2] || "travel";
  const pages = Number(process.argv[3] || 2);
  const perPage = 30;

  console.log(`Fetching Unsplash: q="${query}", pages=${pages}, perPage=${perPage} ...`);

  // ES bağlantısını doğrula
  const info = await es.info();
  console.log("Elasticsearch:", info.name, info.cluster_name);

  const all: UnsplashPhoto[] = [];
  for (let page = 1; page <= pages; page++) {
    console.log(`- fetching page ${page}/${pages}`);
    const batch = await fetchUnsplash(query, page, perPage);
    console.log(`  received ${batch.length} photos`);
    all.push(...batch);
  }

  const docs: Doc[] = all.map(toDoc);
  console.log(`Indexing ${docs.length} docs into ${ES_INDEX}...`);

  const bulkRes = await es.helpers.bulk({
    index: ES_INDEX,
    datasource: docs,
    refreshOnCompletion: true,
    onDocument() {
      return { index: {} };
    },
    // opsiyonel loglar:
    onDrop(doc) {
      console.warn("Dropped doc:", doc);
    },
  });

  console.log("Bulk done:", { total: bulkRes.total, failed: bulkRes.failed });

  const count = await es.count({ index: ES_INDEX });
  console.log("Index count after ingest:", count.count);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
