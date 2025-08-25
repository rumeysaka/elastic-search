"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import Lightbox from "../components/LightBox";
type Cursor = Array<string | number>;

type Doc = {
  id: string;
  title?: string;
  photographer?: string;
  unsplashUrl?: string;
  thumbnailUrl?: string;
  previewUrl?: string;
};

async function postCursor(body: any) {
  const res = await fetch("/api/search-cursor", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("search-cursor failed");
  return res.json() as Promise<{
    items: Doc[];
    nextCursor: Cursor | null;
    total?: number;
  }>;
}

export default function HydratedInfiniteGallery({
  initialItems,
  initialCursor,
  total,
  pageSize,
  initialQuery,
}: {
  initialItems: Doc[];
  initialCursor: Cursor | null;
  total: number;
  pageSize: number;
  initialQuery: { q?: string; preferDateSort?: boolean };
}) {
  const [typed, setTyped] = useState(initialQuery.q ?? "");
  const [q, setQ] = useState(typed);
  const [lbOpen, setLbOpen] = useState(false);
  const [lbSrc, setLbSrc] = useState<string>("");
  const [lbCaption, setLbCaption] = useState<string>("");

  // debounce
  useEffect(() => {
    const t = setTimeout(() => setQ(typed), 400);
    return () => clearTimeout(t);
  }, [typed]);

  const {
    data,
    isPending,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery({
    queryKey: ["gallery-cursor", q, pageSize],
    initialPageParam: initialCursor as Cursor | null,
    initialData: {
      pageParams: [null],
      pages: [{ items: initialItems, nextCursor: initialCursor, total }],
    },
    queryFn: ({ pageParam }) =>
      postCursor({
        q,
        size: pageSize,
        cursor: pageParam,
        preferDateSort: true,
      }),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    staleTime: 60_000,
  });

  const items = (data?.pages ?? [])
    .flatMap((p) => p.items)
    .filter((x) => !!x.thumbnailUrl);

  const sentinel = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hasNextPage || !sentinel.current) return;
    const obs = new IntersectionObserver((entries) =>
      entries.forEach((e) => e.isIntersecting && fetchNextPage())
    );
    obs.observe(sentinel.current);
    return () => obs.disconnect();
  }, [hasNextPage, fetchNextPage]);

  const openLightbox = (it: Doc) => {
    const src = it.previewUrl || it.thumbnailUrl!;
    setLbSrc(src);
    const credit =
      it.photographer && it.unsplashUrl
        ? `${it.title ?? "—"} · Photo by ${it.photographer}`
        : it.title ?? "";
    setLbCaption(credit);
    setLbOpen(true);
  };

  return (
    <>
      <input
        placeholder="Search…"
        defaultValue={typed}
        onChange={(e) => setTyped(e.target.value)}
        style={{ padding: 8, width: "100%", maxWidth: 480 }}
      />

      {isPending && <p>Loading…</p>}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px,1fr))",
          gap: 12,
          marginTop: 12,
        }}
      >
        {/* {items.map((it, idx) => (
          <div key={idx}>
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
        ))} */}
        {items.map((it, idx) => (
          <div
            key={idx}
            onClick={() => openLightbox(it)}
            style={{ cursor: "zoom-in" }}
          >
            <div
              style={{
                position: "relative",
                width: "100%",
                paddingTop: "66%",
              }}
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
                  <a
                    href={it.unsplashUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {it.photographer}
                  </a>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      <Lightbox
        open={lbOpen}
        onClose={() => setLbOpen(false)}
        src={lbSrc}
        caption={lbCaption}
      />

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
