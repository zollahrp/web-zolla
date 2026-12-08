"use client";

/**
 * Kotak isian versi bahasa Inggris (untuk website /en).
 * Terbuka otomatis kalau sudah ada isinya. Kalau dikosongkan, website /en memakai versi Indonesia.
 */
export default function EnglishFields({ filled = false, children }) {
  return (
    <details open={filled} className="group rounded-lg border border-sky-200 bg-sky-50/50 p-3 [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium text-sky-900">
        <span>🇬🇧 Versi English (opsional)</span>
        <span className="text-xs text-sky-700 transition-transform group-open:rotate-180">▾</span>
      </summary>
      <div className="mt-3 space-y-3">
        {children}
        <p className="text-xs text-sky-700/80">Kosongkan kalau belum ada — halaman English akan memakai teks Indonesia.</p>
      </div>
    </details>
  );
}
