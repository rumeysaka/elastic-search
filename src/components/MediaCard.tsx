"use client";
import { MediaDoc } from "../types/es";
import Image from "next/image";

export default function MediaCard({ item }: { item: MediaDoc }) {
  return (
    <div>
      <div style={{ position: "relative", width: "100%", paddingTop: "66%" }}>
        <Image
          src={item.thumbnailUrl}
          alt={item.title || "image"}
          fill
          sizes="(max-width:768px) 50vw, (max-width:1200px) 33vw, 20vw"
          loading="lazy"
          style={{ objectFit: "cover", borderRadius: 8 }}
        />
      </div>
      <div style={{ fontSize: 12, color: "#555", marginTop: 6 }}>
        {item.title ?? "—"}
        {item.photographer && item.unsplashUrl && (
          <>
            {" · Photo by "}
            <a
              href={item.unsplashUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {item.photographer}
            </a>
            {" on Unsplash"}
          </>
        )}
      </div>
    </div>
  );
}
