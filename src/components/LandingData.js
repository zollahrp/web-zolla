"use client";

import { createContext, useContext } from "react";

// Data beranda yang sudah diambil di server (lihat lib/landingData.js).
// Di luar beranda (atau kalau gagal) isinya null, dan komponen kembali mengambil data sendiri.
const LandingDataContext = createContext(null);

export function LandingDataProvider({ data, children }) {
  return <LandingDataContext.Provider value={data}>{children}</LandingDataContext.Provider>;
}

/** Ambil satu bagian data dari server, mis. useLandingData("portfolio"). null = tidak tersedia. */
export function useLandingData(key) {
  const data = useContext(LandingDataContext);
  return data?.[key] ?? null;
}
