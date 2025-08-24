// // src/app/client/page.tsx
// "use client";
// import Image from "next/image";
// import { useEffect, useMemo, useRef } from "react";
// import { useInfiniteSearch } from "@/hooks/useInfiniteSearch";

// export default function ClientPage() {
//   const q = useMemo(() => "", []); // basit; sonra arama input ekleriz
//   const { data, fetchNextPage, hasNextPage, isFetchingNextPage, status } = useInfiniteSearch(q);
//   const items = (data?.pages ?? []).flatMap(p => p.items).filter(x => !!x.thumbnailUrl);

//   const sentinel = useRef<HTMLDivElement | null>(null);
//   useEffect(() => {
//     if (!hasNextPage || !sentinel.current) return;
//     const obs = new IntersectionObserver(entries => {
//       entries.forEach(e => { if (e.isIntersecting) fetchNextPage(); });
//     });
//     obs.observe(sentinel.current);
//     return () => obs.disconnect();
//   }, [hasNextPage, fetchNextPage]);

//   return (
//     <main style={{ maxWidth: 1200, margin: "0 auto", padding: 16 }}>
//       <h1>Infinite Gallery (React Query)</h1>
//       {status === "pending" && <p>Loading…</p>}
//       <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px,1fr))", gap: 12, marginTop: 12 }}>
//         {items.map(it => (
//           <div key={it.id}>
//             <div style={{ position: "relative", width: "100%", paddingTop: "66%" }}>
//               <Image src={it.thumbnailUrl!} alt={it.title || "image"} fill loading="lazy"
//                      sizes="(max-width:768px) 50vw, (max-width:1200px) 33vw, 20vw"
//                      style={{ objectFit: "cover", borderRadius: 8 }} />
//             </div>
//             <div style={{ fontSize: 12, color: "#555", marginTop: 6 }}>
//               {it.title ?? "—"}
//               {it.photographer && it.unsplashUrl && <> · Photo by <a href={it.unsplashUrl} target="_blank">{it.photographer}</a></>}
//             </div>
//           </div>
//         ))}
//       </div>

//       {hasNextPage && (
//         <div ref={sentinel} style={{ padding: 16, textAlign: "center" }}>
//           {isFetchingNextPage ? "Loading…" : "Scroll to load more"}
//         </div>
//       )}
//       {!hasNextPage && status === "success" && <p style={{ opacity: .7, marginTop: 12 }}>No more results.</p>}
//     </main>
//   );
// }
