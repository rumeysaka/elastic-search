"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import ImageCard from "./ImageCard";

type Filters = { q: string; sort?: string; filters?: string };

async function fetchPage({
  pageParam,
  filters,
  signal,
}: {
  pageParam: any;
  filters: Filters;
  signal?: AbortSignal;
}) {
  const res = await fetch("/api/search-cursor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...filters, cursor: pageParam ?? null, limit: 24 }),
    signal,
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch search results");
  return res.json();
}

export default function ImagesGrid({
  initialFilters,
}: {
  initialFilters: Filters;
}) {
  const filters = useMemo(() => initialFilters, [initialFilters]);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["search", filters],
      queryFn: ({ pageParam = null, signal }) =>
        fetchPage({ pageParam, filters, signal }),
      initialPageParam: null,
      getNextPageParam: (last) => last.nextCursor ?? undefined,
      staleTime: 60_000,
    });

  const items = data?.pages.flatMap((p) => p.hits) ?? [];

  return (
    <div className="mx-auto max-w-6xl p-4">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {items.map((it: any) => (
          <ImageCard key={it.id} item={it} />
        ))}
      </div>

      {hasNextPage && (
        <button
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
          className="mt-6 rounded-xl border px-4 py-2"
        >
          {isFetchingNextPage ? "Yükleniyor…" : "Daha fazla"}
        </button>
      )}
    </div>
  );
}
