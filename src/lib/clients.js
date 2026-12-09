"use client";

import { useLandingData } from "@/components/LandingData";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

let cache = null; // satu kali ambil per kunjungan halaman

/** Daftar klien dari dashboard (/zaga/clients). null = tabel belum ada / gagal → pakai daftar bawaan. */
export function fetchClients() {
  if (!cache) {
    cache = supabase
      .from("clients")
      .select("id, name, logo, sort")
      .order("sort")
      .order("id")
      .then(({ data, error }) => (error || !Array.isArray(data) ? null : data))
      .catch(() => null);
  }
  return cache;
}

/** undefined = masih memuat · null = tabel belum ada / gagal · [] / [...] = data */
export function useClients() {
  const server = useLandingData("clients"); // dari server (beranda); null = ambil sendiri
  const [clients, setClients] = useState(() => (server ? server : undefined));
  useEffect(() => {
    if (server) return;
    let alive = true;
    fetchClients().then((c) => alive && setClients(c));
    return () => {
      alive = false;
    };
  }, [server]);
  return clients;
}
