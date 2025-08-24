"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import {
  useInfiniteQuery,
  QueryClient,
  dehydrate,
} from "@tanstack/react-query";

type Doc = {
  id: string;
  title?: string;
  photographer?: string;
  unsplashUrl?: string;
  thumbnailUrl?: string;
};

async function fetchPage(page: number, pageSize: number) {
  const from = page * pageSize;
  const url = new URL("/api/search", window.location.origin);
  url.searchParams.set("size", String(pageSize));
  url.searchParams.set("from", String(from));
  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json() as Promise<{ items: Doc[]; total: number }>;
}

export default function HydratedInfiniteGallery({
  initialItems,
  total,
  pageSize,
}: {
  initialItems: Doc[];
  total: number;
  pageSize: number;
}) {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } =
    useInfiniteQuery({
      queryKey: ["gallery", pageSize],
      initialPageParam: 0,
      initialData: {
        pageParams: [0],
        pages: [{ items: initialItems, total }],
      },
      queryFn: ({ pageParam }) => fetchPage(pageParam, pageSize),
      getNextPageParam: (lastPage, _pages, lastPageParam) => {
        const fetchedCount = (lastPageParam + 1) * pageSize;
        return fetchedCount < lastPage.total ? lastPageParam + 1 : undefined;
      },
      staleTime: 60_000,
    });

  const items = (data?.pages ?? [])
    .flatMap((p) => p.items)
    .filter((x) => !!x.thumbnailUrl);

  const sentinel = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!hasNextPage || !sentinel.current) return;
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.isIntersecting && fetchNextPage());
    });
    obs.observe(sentinel.current);
    return () => obs.disconnect();
  }, [hasNextPage, fetchNextPage]);

  return (
    <>
      {!status && <p>Loading…</p>}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px,1fr))",
          gap: 12,
          marginTop: 12,
        }}
      >
        {items.map((it) => (
          <div key={it.id}>
            <div
              style={{ position: "relative", width: "100%", paddingTop: "66%" }}
            >
              <Image
                src={it.thumbnailUrl!}
                alt={it.title || "image"}
                fill
                sizes="(max-width:768px) 50vw, (max-width:1200px) 33vw, 20vw"
                loading="lazy"
                style={{ objectFit: "cover", borderRadius: 8 }}
              />
            </div>
            <div style={{ fontSize: 12, color: "#555", marginTop: 6 }}>
              {it.title ?? "—"}
              {it.photographer && it.unsplashUrl && (
                <>
                  {" "}
                  · Photo by{" "}
                  <a href={it.unsplashUrl} target="_blank" rel="noreferrer">
                    {it.photographer}
                  </a>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {hasNextPage && (
        <div ref={sentinel} style={{ padding: 16, textAlign: "center" }}>
          {isFetchingNextPage ? "Loading…" : "Scroll to load more"}
        </div>
      )}
      {!hasNextPage && status === "success" && (
        <p style={{ opacity: 0.7, marginTop: 12 }}>No more results.</p>
      )}
    </>
  );
}
