"use client";

import { useEffect, useState } from "react";

export const formatBytes = (n) =>
  !n && n !== 0 ? "" : n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${Math.round(n / 1024)} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;

/**
 * Info gambar di dashboard: "1920×1080 · 83 KB · WebP".
 * `originalSize` (opsional) = ukuran file asli sebelum dikonversi.
 */
export default function ImageInfo({ src, originalSize }) {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    if (!src) return setInfo(null);
    let alive = true;
    const img = new window.Image();
    img.onload = async () => {
      let size = null;
      let type = "";
      try {
        const res = await fetch(src, { method: "HEAD", cache: "no-store" });
        size = Number(res.headers.get("content-length")) || null;
        type = res.headers.get("content-type") || "";
      } catch {}
      if (alive) setInfo({ w: img.naturalWidth, h: img.naturalHeight, size, type });
    };
    img.onerror = () => alive && setInfo({ error: true });
    img.src = src;
    return () => {
      alive = false;
    };
  }, [src]);

  if (!src || !info) return null;
  if (info.error) return <p className="mt-1 text-xs text-red-500">Gambar tidak bisa dimuat.</p>;

  const fmt = (info.type.split("/")[1] || src.split("?")[0].split(".").pop() || "").toUpperCase();
  return (
    <p className="mt-1 text-xs text-gray-500">
      {info.w}×{info.h}px
      {info.size ? ` · ${formatBytes(info.size)}` : ""}
      {fmt ? ` · ${fmt}` : ""}
      {originalSize && info.size && originalSize > info.size ? (
        <span className="text-green-600"> (asli {formatBytes(originalSize)}, hemat {Math.round((1 - info.size / originalSize) * 100)}%)</span>
      ) : null}
    </p>
  );
}
