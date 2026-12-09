"use client";
import { useLandingData } from "@/components/LandingData";
import SkeletonImage from "@/components/ui/SkeletonImage";
import { pick, translateDate, useLocale, useT } from "@/lib/i18n";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useSiteSettings } from "@/lib/siteSettings";
import { Bebas_Neue, Space_Grotesk } from "next/font/google";
import {
  AnimatePresence,
  MotionConfig,
  animate,
  motion,
  useInView,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

const display = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });


const ORANGE = "#EE4D1B";
const EASE = [0.16, 1, 0.3, 1];
const STEP_VH = 75; // panjang scroll per prestasi

const MONTHS = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];
// nilai urut dari tanggal terakhir di teks, mis. "Mei 2025 - Juni 2025" → Juni 2025
function dateValue(d = "") {
  const parts = [...d.toLowerCase().matchAll(/([a-z]+)\s+(\d{4})/g)];
  const last = parts.at(-1);
  if (!last) return Number(d.match(/\d{4}/)?.[0] ?? 0) * 12;
  return Number(last[2]) * 12 + Math.max(0, MONTHS.indexOf(last[1]));
}
const yearOf = (d = "") => d.match(/\d{4}(?!.*\d{4})/)?.[0] ?? "";
// kolom `photo` (foto hari-H) dipakai bila ada; kalau belum ada → logo
const photoOf = (a) => a?.photo || a?.logo;

/* Angka kecil yang menghitung naik saat terlihat */
function Stat({ value, label, accent }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView || !value) return;
    const c = animate(0, value, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, value]);
  return (
    <div ref={ref}>
      <p
        className={`${display.className} text-[clamp(2.2rem,3.4vw,3rem)] leading-none tabular-nums`}
        style={{ color: accent ? ORANGE : "#0F172A" }}
      >
        {String(n).padStart(2, "0")}
      </p>
      <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-400">{label}</p>
    </div>
  );
}

/*
 * Satu foto hari-H. `rel` = posisi relatif terhadap foto aktif:
 *  0  → di tengah: besar, terang, tajam
 * >0  → belum tiba: kecil, gelap, blur, di bawah (maju dari kedalaman)
 * <0  → sudah lewat: mundur ke atas-kanan, mengecil, meredup & blur
 */
function DepthPhoto({ a, k, t }) {
  const tr = useT();
  const locale = useLocale();
  // zona diam ±0.22: foto aktif tetap tajam & di tengah walau scroll berhenti di antara dua prestasi
  const rel = useTransform(t, (v) => {
    const r = k - v;
    const m = Math.max(0, Math.abs(r) - 0.22) / 0.78;
    return Math.sign(r) * m;
  });
  const y = useTransform(rel, [-2, -1, 0, 1, 2], ["-80vh", "-46vh", "0vh", "56vh", "85vh"]);
  const x = useTransform(rel, [-2, -1, 0, 1, 2], ["34%", "22%", "0%", "-6%", "-10%"]);
  const scale = useTransform(rel, [-2, -1, 0, 1, 2], [0.45, 0.62, 1, 0.62, 0.45]);
  const opacity = useTransform(rel, [-2, -1.2, 0, 1.2, 2], [0, 0.45, 1, 0.4, 0]);
  const filter = useTransform(rel, (r) => {
    const d = Math.min(Math.abs(r), 2);
    return `blur(${(d * 7).toFixed(1)}px) grayscale(${Math.min(1, d * 0.7).toFixed(2)})`;
  });
  const zIndex = useTransform(rel, (r) => 100 - Math.round(Math.abs(r) * 10));
  // foto yang sudah jauh (tak terlihat) tidak digambar sama sekali → blur-nya tidak membebani GPU
  const visibility = useTransform(rel, (r) => (Math.abs(r) >= 1.95 ? "hidden" : "visible"));

  return (
    <motion.div
      className="absolute left-1/2 top-1/2 -ml-[41vw] -mt-[25.6vw] w-[82vw] will-change-transform sm:-ml-[min(18vw,270px)] sm:-mt-[min(11.25vw,169px)] sm:w-[min(36vw,540px)]"
      style={{ y, x, scale, opacity, filter, zIndex, visibility }}
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-gradient-to-br from-slate-100 to-slate-300 shadow-[0_40px_80px_-30px_rgba(15,23,42,0.45)] ring-1 ring-black/5">
        {photoOf(a) && (
          <SkeletonImage
            src={photoOf(a)}
            alt={pick(a, "title", locale)}
            fill
            sizes="(max-width: 640px) 82vw, 540px"
            className={a.photo ? "object-cover" : "object-contain p-10"}
          />
        )}
        {!photoOf(a) && (
          <div className={`${display.className} absolute inset-0 grid place-items-center p-8 text-center text-[clamp(1.6rem,3vw,2.6rem)] leading-[0.95] text-slate-500/70`}>
            {pick(a, "title", locale)}
          </div>
        )}
        {a.photo && (
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-black/75 to-transparent px-4 pb-3 pt-10 text-[12px] font-semibold text-white sm:text-[13px]">
          <span aria-hidden>📷</span>
          <span className="truncate">
            {tr({ id: "Dokumentasi", en: "Documentation" })} - {pick(a, "title", locale)}
          </span>
        </div>
        )}
      </div>
    </motion.div>
  );
}

/* Tahun di garis tengah: tahun lalu di atas, tahun aktif menempel di atas foto (oranye), tahun depan di bawah */
const YEAR_SLOTS = { "-1": "7%", 0: "21%", 1: "90%" };
function YearMark({ year, slot }) {
  const visible = slot >= -1 && slot <= 1;
  const lit = slot === 0;
  return (
    <motion.div
      className="absolute left-1/2 z-[110] -translate-x-1/2 -translate-y-1/2"
      initial={false}
      animate={{
        top: visible ? YEAR_SLOTS[slot] : slot < 0 ? "-10%" : "110%",
        opacity: visible ? 1 : 0,
      }}
      transition={{ type: "spring", stiffness: 70, damping: 18 }}
    >
      <motion.span
        className={`${display.className} block px-2 leading-none tabular-nums`}
        style={{ backgroundColor: "#FFFFFF" }}
        initial={false}
        animate={{ color: lit ? ORANGE : "rgba(15,23,42,0.3)", fontSize: lit ? "2.8rem" : "1.7rem" }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        {year}
      </motion.span>
    </motion.div>
  );
}

/* Foto kecil di latar, bergeser pelan (parallax) */
function BgPhoto({ src, spot, p }) {
  const y = useTransform(p, [0, 1], [`${spot.from}vh`, `${spot.to}vh`]);
  return (
    <motion.div
      aria-hidden
      className="absolute overflow-hidden rounded-lg bg-white opacity-[0.35] shadow-sm ring-1 ring-black/5 blur-[3px]"
      style={{ left: spot.left, top: spot.top, width: spot.w, aspectRatio: "16/10", y }}
    >
      <Image src={src} alt="" fill sizes="220px" className="object-contain p-4" />
    </motion.div>
  );
}

const BG_SPOTS = [
  { left: "6%", top: "52%", w: "13vw", from: 10, to: -40 },
  { left: "11%", top: "82%", w: "15vw", from: 20, to: -70 },
  { left: "72%", top: "6%", w: "14vw", from: 0, to: -30 },
  { left: "86%", top: "40%", w: "11vw", from: 30, to: -50 },
  { left: "30%", top: "92%", w: "10vw", from: 10, to: -60 },
];

export default function Achievement() {
  const tr = useT();
  const locale = useLocale();
  // jumlah kompetisi yang pernah diikuti — diatur di dashboard (/zaga/settings)
  const competitionsJoined = Number(useSiteSettings().competitions_joined) || 0;
  const server = useLandingData("achievements"); // dari server (null = tidak ada → ambil sendiri)
  const [itemsRaw, setItems] = useState(() =>
    server ? [...server].sort((a, b) => dateValue(b.date) - dateValue(a.date)) : null
  ); // null = masih memuat
  const loadingItems = itemsRaw === null;
  const items = itemsRaw || [];
  const [active, setActive] = useState(0);
  const trackRef = useRef(null);

  useEffect(() => {
    if (server) return; // sudah ada dari server
    supabase
      .from("achievements")
      .select("*")
      .then(({ data, error }) => {
        // urut dari yang terbaru → paling lama (scroll ke bawah = mundur dalam waktu)
        setItems(!error && data ? [...data].sort((a, b) => dateValue(b.date) - dateValue(a.date)) : []);
      });
  }, [server]);

  const n = Math.max(items.length, 1);

  // section dikunci; progres scroll → posisi kontinu di antara prestasi
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 70, damping: 22, mass: 0.7 });
  const t = useTransform(p, (v) => v * (n - 1));
  useMotionValueEvent(t, "change", (v) => {
    const r = Math.min(n - 1, Math.max(0, Math.round(v)));
    setActive((prev) => (prev === r ? prev : r));
  });
  const thumbY = useTransform(p, [0, 1], ["0%", "200%"]);

  const years = useMemo(() => {
    return [...new Set(items.map((a) => yearOf(a.date)))];
  }, [items]);

  const cur = items[active];
  const curYearIdx = years.indexOf(yearOf(cur?.date));
  const winners = items.filter((a) => a.type === "kompetisi").length;

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="achievement"
        aria-labelledby="achievement-title"
        className={`${grotesk.className} relative bg-white`}
      >
        <div ref={trackRef} className="relative" style={{ height: `${(n - 1) * STEP_VH + 130}vh` }}>
          <div className="sticky top-0 h-screen overflow-hidden">
            {/* foto-foto kecil di latar */}
            {items
              .slice(0, BG_SPOTS.length)
              .map((a, i) => (photoOf(a) ? <BgPhoto key={a.id} src={photoOf(a)} spot={BG_SPOTS[i]} p={p} /> : null))}

            {/* garis tipis di tengah + progres oranye */}
            {/* sambungan halus dari latar Portfolio (#F3F5F9) ke putih */}
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[30vh] bg-gradient-to-b from-[#F3F5F9] to-white" />
            <div className="absolute bottom-0 left-1/2 top-0 w-px bg-neutral-900/10" />
            <motion.div
              className="absolute left-1/2 top-0 h-full w-[2px] -translate-x-1/2 origin-top"
              style={{ background: ORANGE, scaleY: p }}
            />

            {years.map((year, yi) => (
              <YearMark key={year} year={year} slot={yi - curYearIdx} />
            ))}

            {/* judul */}
            <div className="absolute left-5 top-24 z-[120] sm:left-8 sm:top-28 lg:left-16">
              <p
                className="mb-3 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.3em]"
                style={{ color: ORANGE }}
              >
                <span className="h-px w-6" style={{ background: ORANGE }} />
                {tr({ id: "Pencapaian", en: "Achievements" })}
              </p>
              <h2 id="achievement-title" className={`${display.className} text-[clamp(2.8rem,6vw,5.2rem)] leading-[0.88] text-neutral-900`}>
                {tr({ id: "Dari lomba", en: "Round" })}
                <br />
                {tr({ id: "ke lomba.", en: "after round." })}
              </h2>
              <div className="mt-6 hidden gap-7 sm:flex">
                <Stat value={winners} label={tr({ id: "Juara & Top", en: "Wins & Top" })} accent />
                <Stat value={competitionsJoined} label={tr({ id: "Kompetisi", en: "Competitions" })} />
                <Stat value={items.length} label={tr({ id: "Penghargaan", en: "Awards" })} />
              </div>
            </div>

            {/* panggung foto */}
            <div className="absolute inset-0 top-[6%] sm:top-[8%]">
              {loadingItems ? (
                // kartu kosong berkilau di posisi foto aktif selama data dimuat
                <div
                  aria-hidden
                  className="skeleton absolute left-1/2 top-1/2 -ml-[41vw] -mt-[25.6vw] aspect-[16/10] w-[82vw] rounded-xl sm:-ml-[min(18vw,270px)] sm:-mt-[min(11.25vw,169px)] sm:w-[min(36vw,540px)]"
                />
              ) : (
                items.map((a, k) => <DepthPhoto key={a.id} a={a} k={k} t={t} />)
              )}
            </div>

            {/* keterangan di samping foto aktif */}
            <div className="absolute inset-x-5 bottom-[8%] z-[120] sm:inset-x-auto sm:bottom-auto sm:left-[74%] sm:right-[6%] sm:top-[46%]">
              {loadingItems && (
                <div aria-hidden className="space-y-3">
                  <span className="skeleton block h-9 w-4/5 rounded-md" />
                  <span className="skeleton block h-9 w-3/5 rounded-md" />
                  <span className="skeleton mt-5 block h-3.5 w-2/3 rounded-full" />
                  <span className="skeleton block h-3 w-1/3 rounded-full" />
                </div>
              )}
              <AnimatePresence mode="wait">
                {cur && (
                  <motion.div key={cur.id} initial="hide" animate="show" exit="out">
                    {[
                      <h3 key="t" className={`${display.className} text-[clamp(1.9rem,2.9vw,2.9rem)] leading-[0.92] text-neutral-900`}>
                        {pick(cur, "title", locale)}
                      </h3>,
                      <p key="e" className="mt-4 text-[14px] leading-relaxed text-neutral-500">
                        {pick(cur, "event", locale)?.trim()}
                      </p>,
                      <p key="d" className="mt-2 text-[12px] font-semibold uppercase tracking-[0.18em]" style={{ color: ORANGE }}>
                        {translateDate(cur.date, locale)}
                      </p>,
                    ].map((el, i) => (
                      <motion.div
                        key={i}
                        variants={{
                          hide: { opacity: 0, y: 18, filter: "blur(8px)" },
                          show: {
                            opacity: 1,
                            y: 0,
                            filter: "blur(0px)",
                            transition: { duration: 0.6, ease: EASE, delay: 0.08 + i * 0.08 },
                          },
                          out: { opacity: 0, y: -12, filter: "blur(6px)", transition: { duration: 0.25 } },
                        }}
                      >
                        {el}
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* scrollbar kecil di kanan */}
            <div className="absolute right-5 top-1/2 hidden h-[22vh] w-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-neutral-900/10 sm:block lg:right-10">
              <motion.div className="absolute inset-x-0 top-0 h-1/3 rounded-full bg-neutral-900" style={{ y: thumbY }} />
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
