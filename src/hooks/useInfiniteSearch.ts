// src/hooks/useInfiniteSearch.ts
"use client";
import { useInfiniteQuery } from "@tanstack/react-query";

export type Doc = {
  id: string;
  title?: string;
  photographer?: string;
  unsplashUrl?: string;
  thumbnailUrl?: string;
  previewUrl?: string;
  text?: string;
  keywords?: string[];
};

const PAGE_SIZE = 24;

async function fetchPage({ pageParam, q }: { pageParam: number; q?: string }) {
  const from = pageParam * PAGE_SIZE;
  const url = new URL("/api/search", window.location.origin);
  url.searchParams.set("size", String(PAGE_SIZE));
  url.searchParams.set("from", String(from));
  if (q?.trim()) url.searchParams.set("q", q.trim());
  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json() as Promise<{ items: Doc[]; total: number }>;
}

export function useInfiniteSearch(q?: string) {
  return useInfiniteQuery({
    queryKey: ["gallery", q],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => fetchPage({ pageParam, q }),
    getNextPageParam: (last, _pages, page) => {
      const fetched = (page + 1) * PAGE_SIZE;
      return fetched < last.total ? page + 1 : undefined;
    },
    staleTime: 60_000,
  });
}
