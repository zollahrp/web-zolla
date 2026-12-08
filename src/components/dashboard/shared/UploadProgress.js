"use client";

import { useEffect, useState } from "react";
import { formatBytes } from "./ImageInfo";

const STEPS = [
  { key: "convert", label: "Mengubah ke WebP" },
  { key: "upload", label: "Meng-upload" },
];

/**
 * Tampilan proses upload gambar: pratinjau file + spinner + langkah (WebP → upload).
 * `stage`: "convert" | "upload"; `file`: file asli yang dipilih; `result`: file hasil WebP (opsional).
 */
export default function UploadProgress({ stage, file, result, note }) {
  const [preview, setPreview] = useState("");

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const current = STEPS.findIndex((s) => s.key === stage);

  return (
    <div className="flex items-center gap-4 text-left" aria-live="polite">
      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
        {preview && <img src={preview} alt="" className="h-full w-full object-cover opacity-60" />}
        <span className="absolute inset-0 grid place-items-center">
          <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-white/70 border-t-[#FD853A] shadow" />
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <ol className="space-y-1">
          {STEPS.map((s, i) => {
            const done = i < current;
            const active = i === current;
            return (
              <li key={s.key} className={`flex items-center gap-2 text-xs ${active ? "font-semibold text-gray-800" : done ? "text-green-600" : "text-gray-400"}`}>
                <span className={`grid h-4 w-4 place-items-center rounded-full text-[10px] ${done ? "bg-green-500 text-white" : active ? "bg-[#FD853A] text-white" : "bg-gray-200"}`}>
                  {done ? "✓" : i + 1}
                </span>
                {s.label}
                {active && "…"}
                {s.key === "convert" && done && result && file && (
                  <span className="font-normal text-gray-500">
                    {formatBytes(file.size)} → {formatBytes(result.size)}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        {/* bar berjalan */}
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-[#FD853A] transition-all duration-500"
            style={{ width: stage === "convert" ? "45%" : "85%" }}
          />
        </div>
        {file && (
          <p className="mt-1 truncate text-[11px] text-gray-400">
            {note ? `${note} · ` : ""}
            {file.name}
          </p>
        )}
      </div>
    </div>
  );
}
