"use client";

import { useLandingData } from "@/components/LandingData";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

// Nilai bawaan — dipakai kalau tabel `site_settings` belum ada / kunci belum diisi.
export const DEFAULT_SETTINGS = {
  competitions_joined: "24", // jumlah kompetisi yang pernah diikuti (Achievement)
  clients_count: "9", // cadangan angka "9+ tempat kerja & kolaborasi" (CTA) selama tabel clients belum ada
  whatsapp: "6281289326329", // nomor WA tombol "Mulai Diskusi Gratis" (format 62…)
};

let cache = null; // satu kali ambil per kunjungan halaman

export function fetchSiteSettings() {
  if (!cache) {
    cache = supabase
      .from("site_settings")
      .select("key, value")
      .then(({ data, error }) => {
        const out = { ...DEFAULT_SETTINGS };
        if (!error && Array.isArray(data)) {
          for (const { key, value } of data) if (value !== null && value !== "") out[key] = String(value);
        }
        return out;
      })
      .catch(() => ({ ...DEFAULT_SETTINGS }));
  }
  return cache;
}

// baris { key, value } → objek pengaturan (nilai kosong diabaikan)
const toSettings = (rows) => {
  const out = { ...DEFAULT_SETTINGS };
  for (const { key, value } of rows || []) if (value !== null && value !== "") out[key] = String(value);
  return out;
};

export function useSiteSettings() {
  const server = useLandingData("settings"); // dari server (beranda); null = ambil sendiri
  const [settings, setSettings] = useState(() => (server ? toSettings(server) : DEFAULT_SETTINGS));
  useEffect(() => {
    if (server) return;
    let alive = true;
    fetchSiteSettings().then((s) => alive && setSettings(s));
    return () => {
      alive = false;
    };
  }, [server]);
  return settings;
}

/** Ubah "0812…" / "+62 812-…" jadi "62812…" untuk link wa.me */
export const toWaNumber = (v = "") => {
  const d = String(v).replace(/\D/g, "");
  return d.startsWith("0") ? `62${d.slice(1)}` : d;
};
