"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { restoreScroll } from "@/lib/returnScroll";

/** Kembalikan posisi scroll beranda setelah pengunjung menekan "Kembali" dari halaman lain. */
export default function ScrollRestorer() {
  const pathname = usePathname();
  useEffect(() => restoreScroll(pathname), [pathname]);
  return null;
}
