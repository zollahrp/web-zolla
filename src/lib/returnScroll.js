"use client";

// Ingat posisi scroll saat pindah dari beranda ke halaman lain (mis. /projects),
// supaya tombol "Kembali" membawa pengunjung ke tempat semula, bukan ke hero lagi.
const KEY = "zolla:return-to";

export function rememberScroll() {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ path: location.pathname, y: Math.round(window.scrollY) }));
  } catch {}
}

/** Alamat asal (mis. "/" atau "/en") kalau pengunjung datang dari beranda; null kalau tidak. */
export function returnPath() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || "null")?.path ?? null;
  } catch {
    return null;
  }
}

/**
 * Dipanggil di beranda: kalau ada posisi tersimpan untuk halaman ini, scroll ke sana.
 * Diulang beberapa kali karena tinggi section (galeri, pengalaman, dll.) baru pas setelah data dimuat.
 */
export function restoreScroll(pathname) {
  let saved;
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY) || "null");
  } catch {}
  if (!saved || saved.path !== pathname) return () => {};
  sessionStorage.removeItem(KEY);

  const go = () => window.scrollTo({ top: saved.y, behavior: "instant" });
  const timers = [0, 80, 250, 500, 900, 1400].map((ms) => setTimeout(go, ms));
  // berhenti memaksa posisi kalau pengunjung sudah scroll sendiri
  const stop = () => timers.forEach(clearTimeout);
  window.addEventListener("wheel", stop, { once: true, passive: true });
  window.addEventListener("touchstart", stop, { once: true, passive: true });
  return () => {
    stop();
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
  };
}
