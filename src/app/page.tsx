import { es, ES_INDEX } from "@/lib/es";
import HydratedInfiniteGallery from "@/components/HydratedInfiniteGallery";

export const revalidate = 60;

export default async function Page() {
  const PAGE_SIZE = 24;

  const { hits, total } = await (async () => {
    const res = await es.search<{
      id?: string;
      title?: string;
      thumbnailUrl?: string;
      photographer?: string;
      unsplashUrl?: string;
    }>({
      index: ES_INDEX,
      query: { match_all: {} },
      from: 0,
      size: PAGE_SIZE,
      track_total_hits: true,
      _source: ["id", "title", "thumbnailUrl", "photographer", "unsplashUrl"],
    });
    const items = res.hits.hits
      .map((h) => ({ id: (h._source?.id ?? h._id)!, ...h._source }))
      .filter((x) => !!x.thumbnailUrl);
    const total =
      typeof res.hits.total === "number"
        ? res.hits.total
        : res.hits.total?.value ?? items.length;
    return { hits: items, total };
  })();

  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: 16 }}>
      <h1>Gallery (SSR + CSR)</h1>
      <HydratedInfiniteGallery
        initialItems={hits}
        total={total}
        pageSize={24}
      />
    </main>
  );
}
