import { es, ES_INDEX } from "@/lib/es";
import { buildQuery, sortSpec } from "@/lib/search";
import HydratedInfiniteGallery from "@/components/HydratedInfiniteGallery";

export const revalidate = 60;

export default async function Page() {
  const PAGE_SIZE = 24;
  const q = ""; // URL'den okumak istersen burayı ileride genişletiriz

  const { hits } = await es.search({
    index: ES_INDEX,
    query: buildQuery({ q }),
    size: PAGE_SIZE,
    sort: sortSpec({ preferDateSort: true }),
    _source: [
      "id",
      "title",
      "thumbnailUrl",
      "photographer",
      "unsplashUrl",
      "createdAt",
    ],
    track_total_hits: true,
  });

  const items = hits.hits.map((h: any) => ({
    id: h._source?.id ?? h._id,
    ...h._source,
  }));
  const firstCursor = hits.hits.length
    ? (hits.hits[hits.hits.length - 1].sort as any)
    : null;
  const total =
    typeof hits.total === "number"
      ? hits.total
      : hits.total?.value ?? items.length;

  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: 16 }}>
      <h1>Gallery (SSR first page + CSR infinite)</h1>
      <HydratedInfiniteGallery
        initialItems={items}
        initialCursor={firstCursor}
        total={total}
        pageSize={PAGE_SIZE}
        initialQuery={{ q, preferDateSort: true }}
      />
    </main>
  );
}
