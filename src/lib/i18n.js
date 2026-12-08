"use client";

// Dua bahasa: Indonesia (alamat biasa, mis. "/") dan Inggris (diawali "/en", mis. "/en").
// Bahasa dibaca dari alamat halaman, jadi tidak perlu state global.
import { usePathname } from "next/navigation";

export const LOCALES = ["id", "en"];

export function localeOf(pathname = "") {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "id";
}

export function useLocale() {
  return localeOf(usePathname() || "/");
}

/** Pilih teks sesuai bahasa: t({ id: "Halo", en: "Hello" }) */
export function useT() {
  const locale = useLocale();
  // hanya objek { id, en } yang diterjemahkan; teks/array biasa dikembalikan apa adanya
  return (pair) => (pair && typeof pair === "object" && !Array.isArray(pair) && "id" in pair ? pair[locale] ?? pair.id : pair);
}

/** Alamat halaman yang sama di bahasa lain: "/" ⇄ "/en", "/projects" ⇄ "/en/projects" */
export function switchLocalePath(pathname = "/", to) {
  const base = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  if (to === "id") return base;
  return base === "/" ? "/en" : `/en${base}`;
}

/** Alamat halaman internal sesuai bahasa yang sedang dipakai */
export function localHref(href, locale) {
  if (locale !== "en" || !href.startsWith("/") || href.startsWith("/en")) return href;
  return href === "/" ? "/en" : `/en${href}`;
}

/**
 * Data dari dashboard: pakai kolom `<field>_en` kalau ada & diisi,
 * kalau kosong → kembali ke versi Indonesia (tidak pernah tampil kosong).
 */
export function pick(item, field, locale) {
  if (!item) return "";
  if (locale === "en") {
    const en = item[`${field}_en`];
    if (typeof en === "string" && en.trim()) return en;
  }
  return item[field] ?? "";
}

// nama bulan Indonesia (lengkap & singkatan) → Inggris
const MONTHS_ID = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT_ID = { jan: 0, feb: 1, mar: 2, apr: 3, mei: 4, jun: 5, jul: 6, agu: 7, agt: 7, ags: 7, sep: 8, okt: 9, nov: 10, des: 11 };

/** "April 2025 - Sekarang" → "April 2025 – Present" (untuk bahasa Inggris) */
export function translateDate(str = "", locale) {
  if (locale !== "en" || !str) return str;
  return str
    .replace(/\b(sekarang|saat ini|kini)\b/gi, "Present")
    .replace(/\b([A-Za-z]+)\b/g, (w) => {
      const lower = w.toLowerCase();
      const full = MONTHS_ID.indexOf(lower);
      if (full >= 0) return MONTHS_EN[full];
      if (lower in SHORT_ID) return MONTHS_EN[SHORT_ID[lower]].slice(0, 3);
      return w;
    });
}

// kategori portfolio yang sudah ada di dashboard → Inggris
const CATEGORY_EN = {
  tulisan: "Writing",
  "motion graphics": "Motion Graphics",
  powerpoint: "PowerPoint",
  website: "Website",
  "mobile app": "Mobile App",
  "ui/ux": "UI/UX",
};
export function translateCategory(cat = "", locale) {
  if (locale !== "en") return cat;
  return CATEGORY_EN[cat.toLowerCase()] ?? cat;
}

