"use client";
import { useEffect } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";

type Props = {
  open: boolean;
  onClose: () => void;
  src: string;
  alt?: string;
  caption?: string;           // title / photographer gibi
};

export default function Lightbox({ open, onClose, src, alt, caption }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  const node = typeof window !== "undefined" ? document.body : null;
  if (!node) return null;

  return createPortal(
    <div
      aria-modal="true"
      role="dialog"
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,.85)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
      }}
    >
      {/* Close button (sağ üst) */}
      <button
        onClick={onClose}
        aria-label="Close"
        style={{
          position: "fixed", top: 16, right: 16, width: 40, height: 40,
          borderRadius: 999, background: "rgba(255,255,255,.15)",
          color: "#fff", border: "none", cursor: "pointer",
        }}
      >
        {/* X icon (SVG) */}
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden>
          <path fill="currentColor" d="M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7A1 1 0 0 0 5.7 7.11L10.59 12l-4.9 4.89a1 1 0 1 0 1.41 1.41L12 13.41l4.89 4.9a1 1 0 0 0 1.41-1.41L13.41 12l4.9-4.89a1 1 0 0 0-.01-1.4Z"/>
        </svg>
      </button>

      {/* İçerik (tıklamayı stopla ki img'e tıklayınca kapanmasın) */}
      <div onClick={(e) => e.stopPropagation()} style={{ maxWidth: "90vw", maxHeight: "85vh" }}>
        <div style={{ position: "relative", width: "90vw", height: "80vh" }}>
          <Image
            src={src}
            alt={alt || "image"}
            fill
            sizes="90vw"
            style={{ objectFit: "contain" }}
            priority
          />
        </div>
        {caption && (
          <div style={{ color: "#eee", marginTop: 8, textAlign: "center", fontSize: 14 }}>
            {caption}
          </div>
        )}
      </div>
    </div>,
    node
  );
}
