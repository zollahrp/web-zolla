"use client";

import { useEffect } from "react";

/**
 * Jeda semua animasi CSS berulang (ikon melayang, kursor, alur, dll.) di section
 * yang sedang tidak terlihat — efeknya tetap sama, tapi tidak membebani CPU/GPU
 * saat pengunjung berada di bagian lain halaman. Lihat aturan [data-offscreen] di globals.css.
 */
export default function OffscreenPauser() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) e.target.removeAttribute("data-offscreen");
          else e.target.setAttribute("data-offscreen", "");
        }
      },
      { rootMargin: "200px 0px" }
    );
    const watch = () => document.querySelectorAll("main section, body > section, section").forEach((el) => io.observe(el));
    watch();
    // section yang muncul belakangan (setelah data dimuat) ikut diamati — dicek paling sering 2x/detik
    let timer = 0;
    const mo = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(watch, 500);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      clearTimeout(timer);
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return null;
}
