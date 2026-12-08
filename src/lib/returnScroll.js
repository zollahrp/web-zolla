"use client";

// Ingat posisi scroll saat pindah dari beranda ke halaman lain (mis. /projects),
// supaya tombol "Kembali" membawa pengunjung ke tempat semula, bukan ke hero lagi.
const KEY = "zolla:return-to";

export function rememberScroll() {
  try {
    // simpan relatif terhadap section tempat pengunjung berada (mis. "portfolio" + 1200px),
    // karena tinggi section di atasnya bisa berubah saat data dimuat ulang
    const y = window.scrollY;
    const sections = [...document.querySelectorAll("section[id]")];
    const here = sections.filter((el) => el.offsetTop <= y + 1).at(-1);
    sessionStorage.setItem(
      KEY,
      JSON.stringify({ path: location.pathname, id: here?.id ?? null, offset: here ? Math.round(y - here.offsetTop) : Math.round(y) })
    );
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
// posisi yang sedang dipulihkan — disimpan di memori karena React (mode dev) menjalankan
// effect dua kali: putaran pertama langsung dibersihkan, putaran kedua tetap perlu datanya
let pending = null;

export function restoreScroll(pathname) {
  if (!pending) {
    try {
      pending = JSON.parse(sessionStorage.getItem(KEY) || "null");
      sessionStorage.removeItem(KEY);
    } catch {}
  }
  const saved = pending;
  if (!saved || saved.path !== pathname) return () => {};

  const targetY = () => {
    const el = saved.id && document.getElementById(saved.id);
    return el ? el.offsetTop + saved.offset : saved.offset;
  };

  // matikan "scroll anchoring" browser selama memulihkan, supaya tidak ikut menggeser
  const root = document.documentElement;
  const prevAnchor = root.style.overflowAnchor;
  root.style.overflowAnchor = "none";

  // ulangi tiap 100 ms sampai posisi tercapai & tinggi halaman stabil ±1 detik (maks. 8 detik)
  let stableTicks = 0;
  let lastHeight = 0;
  const started = Date.now();
  const tick = () => {
    const y = targetY();
    window.scrollTo({ top: y, behavior: "instant" });
    const h = root.scrollHeight;
    const reached = Math.abs(window.scrollY - y) < 2;
    stableTicks = reached && h === lastHeight ? stableTicks + 1 : 0;
    lastHeight = h;
    if (stableTicks >= 10 || Date.now() - started > 8000) finish();
  };
  const timer = setInterval(tick, 100);
  tick();

  // cleanup (unmount): hentikan saja, posisi tetap disimpan untuk putaran berikutnya
  function stop() {
    clearInterval(timer);
    root.style.overflowAnchor = prevAnchor;
    window.removeEventListener("wheel", finish);
    window.removeEventListener("touchstart", finish);
    window.removeEventListener("keydown", finish);
  }
  // selesai / pengunjung sudah scroll sendiri: hentikan & lupakan posisinya
  function finish() {
    stop();
    pending = null;
  }
  window.addEventListener("wheel", finish, { passive: true });
  window.addEventListener("touchstart", finish, { passive: true });
  window.addEventListener("keydown", finish);
  return stop;
}
