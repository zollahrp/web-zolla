"use client";
import { useLandingData } from "@/components/LandingData";
import { pick, translateDate, useLocale, useT } from "@/lib/i18n";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Bebas_Neue, Space_Grotesk } from "next/font/google";
import {
  MotionConfig,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";

const display = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });

const ORANGE = "#EE4D1B";
const EASE = [0.16, 1, 0.3, 1];
const STEP = 0.84; // tinggi satu angka (em) di odometer

// dipakai saat data API belum datang (dan untuk render awal di server)
const FALLBACK = [
  { company: "Puna Indonesia", period: "April 2025 - Sekarang", position: "Head of Creative and Innovation" },
  { company: "Liza Collection", period: "Januari 2025 - Mei 2025", position: "UI/UX Designer dan Frontend Engineer SiKAFA" },
  { company: "SV IPB University", period: "Januari 2025 - Mei 2025", position: "Pembuatan Game Board dan Augmented Reality Limbo" },
  { company: "SV IPB University", period: "April 2025", position: "Asisten Dosen Akreditasi TPL SV IPB" },
  { company: "SV IPB University", period: "Agustus 2024 - Desember 2024", position: "Fullstack dan UI/UX Designer Fishco" },
  { company: "SV IPB University", period: "Agustus 2023 - September 2023", position: "Creative Director" },
];

const yearOf = (period = "") => Number(period.match(/\d{4}/)?.[0]) || 0;

/* Satu kolom angka 0–9 yang "berputar" ke angka tujuan, dengan blur gerak saat cepat */
function DigitColumn({ digit, ghost }) {
  const pos = useSpring(digit, { stiffness: 65, damping: 17, mass: 1 });
  useEffect(() => {
    pos.set(digit);
  }, [digit, pos]);
  const y = useTransform(pos, (v) => `${-(9 - v) * STEP}em`); // kolom 9→0: angka berikutnya (lebih kecil) datang dari bawah
  const vel = useVelocity(pos);
  const filter = useTransform(vel, (v) => `blur(${Math.min(Math.abs(v) * 0.9, 7).toFixed(2)}px)`);

  const column = (
    <motion.span className="flex flex-col" style={{ y, filter }}>
      {Array.from({ length: 10 }, (_, k) => 9 - k).map((n) => (
        <span
          key={n}
          className="flex items-center justify-center bg-gradient-to-b from-white/25 via-white to-white bg-clip-text text-transparent"
          style={{ height: `${STEP}em` }}
        >
          {n}
        </span>
      ))}
    </motion.span>
  );

  if (!ghost) {
    return (
      <span className="block overflow-hidden" style={{ height: `${STEP}em` }}>
        {column}
      </span>
    );
  }
  // kolom yang berganti: angka sebelum/sesudahnya terlihat samar di atas & bawah
  return (
    <span
      className="block overflow-hidden"
      style={{
        height: `${STEP * 3}em`,
        margin: `-${STEP}em 0`,
        maskImage:
          "linear-gradient(to bottom, transparent 2%, rgba(0,0,0,.2) 22%, #000 33.4%, #000 66.6%, rgba(0,0,0,.16) 78%, transparent 98%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 2%, rgba(0,0,0,.2) 22%, #000 33.4%, #000 66.6%, rgba(0,0,0,.16) 78%, transparent 98%)",
      }}
    >
      <span className="block" style={{ paddingTop: `${STEP}em` }}>
        {column}
      </span>
    </span>
  );
}

function Odometer({ year, ghostCols }) {
  const t = useT();
  const digits = String(year).padStart(4, "0").split("").map(Number);
  return (
    <div
      className={`${display.className} flex text-[clamp(7.5rem,21vw,19rem)] leading-none tracking-[-0.01em]`}
      aria-live="polite"
      aria-label={`${t({ id: "Tahun", en: "Year" })} ${year}`}
    >
      {digits.map((d, i) => (
        <DigitColumn key={i} digit={d} ghost={ghostCols[i]} />
      ))}
    </div>
  );
}

function Item({ item, lit, current, index }) {
  const locale = useLocale();
  return (
    <motion.li
      className="relative grid grid-cols-[3.2rem_1fr] gap-x-4 border-t border-white/10 py-4 sm:grid-cols-[4rem_1fr] sm:py-5"
      initial={{ opacity: 0, x: 30, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, ease: EASE, delay: 0.1 + index * 0.06 }}
    >
      {/* garis aktif tumbuh di atas item */}
      <motion.span
        aria-hidden
        className="absolute -top-px left-0 h-px w-full origin-left"
        style={{ background: ORANGE }}
        initial={false}
        animate={{ scaleX: current ? 1 : 0 }}
        transition={{ duration: 0.9, ease: EASE }}
      />
      <motion.span
        className="pt-1 text-[13px] font-semibold tabular-nums"
        initial={false}
        animate={{ color: lit ? ORANGE : "rgba(255,255,255,0.22)" }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        {yearOf(item.period)}
      </motion.span>
      <motion.div
        initial={false}
        animate={{ opacity: lit ? 1 : 0.28, x: lit ? 0 : -4 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {/* baris atas: nama perusahaan (besar) · lokasi di kanan */}
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
          <h3 className="text-[15px] font-bold leading-snug text-white sm:text-[19px]">{item.company}</h3>
          {item.location && (
            <span className="shrink-0 text-[12px] text-white/45 sm:text-right sm:text-[13px]">{item.location}</span>
          )}
        </div>
        {/* bawah: posisi · divisi · periode */}
        <p className="mt-1 text-[12px] text-white/55 sm:text-[13px]">
          {pick(item, "position", locale)}
          {item.division && <> · {pick(item, "division", locale)}</>}
          <span className="hidden sm:inline"> · {translateDate(item.period, locale)}</span>
        </p>
      </motion.div>
    </motion.li>
  );
}

export default function Experience() {
  const t = useT();
  const server = useLandingData("experiences"); // dari server (null = tidak ada → ambil sendiri)
  const [data, setData] = useState(() => (server?.length ? server : FALLBACK));
  const [step, setStep] = useState(0);
  const trackRef = useRef(null);
  const windowRef = useRef(null);
  const listRef = useRef(null);
  const [listY, setListY] = useState(0);

  useEffect(() => {
    if (server) return; // sudah ada dari server
    let alive = true;
    fetch("/api/experiences")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (alive && Array.isArray(res) && res.length) setData(res);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [server]);

  const items = useMemo(
    () => [...data].sort((a, b) => yearOf(b.period) - yearOf(a.period)),
    [data]
  );
  const years = useMemo(() => [...new Set(items.map((i) => yearOf(i.period)))], [items]);
  // kolom angka yang berubah antar tahun → diberi "bayangan" angka tetangga
  const ghostCols = useMemo(() => {
    const strs = years.map((y) => String(y).padStart(4, "0"));
    return [0, 1, 2, 3].map((c) => new Set(strs.map((s) => s[c])).size > 1);
  }, [years]);

  // section dikunci (sticky); progres scroll menentukan tahun yang aktif
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const bar = useSpring(scrollYProgress, { stiffness: 80, damping: 22 });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const s = Math.min(years.length - 1, Math.max(0, Math.floor(v * years.length)));
    setStep((prev) => (prev === s ? prev : s));
  });

  const year = years[Math.min(step, years.length - 1)];
  const firstLit = items.findIndex((i) => yearOf(i.period) === year);

  // daftar kanan dibatasi tingginya (tidak menabrak navbar); geser otomatis ke tahun aktif
  useLayoutEffect(() => {
    const measure = () => {
      const win = windowRef.current;
      const list = listRef.current;
      const li = list?.children[Math.max(0, firstLit)];
      if (!win || !list || !li) return;
      const max = Math.max(0, list.scrollHeight - win.clientHeight);
      // sisakan sedikit item sebelumnya di atas supaya terasa bersambung
      setListY(-Math.min(max, Math.max(0, li.offsetTop - 28)));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [firstLit, items]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="experience"
        aria-labelledby="experience-title"
        className={`${grotesk.className} relative bg-[#0A0F1C]`}
      >
        <div ref={trackRef} style={{ height: `${years.length * 85 + 40}vh` }}>
          <div className="sticky top-0 flex h-screen items-center overflow-hidden">
            {/* grid & cahaya latar */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-[0.3] [mask-image:radial-gradient(ellipse_at_left,#000_10%,transparent_65%)]"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.05) 1px,transparent 1px)",
                backgroundSize: "56px 56px",
              }}
            />

            <div className="relative mx-auto grid w-full max-w-screen-xl grid-cols-1 items-center gap-6 px-5 pt-20 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:px-16 lg:pt-0">
              {/* kiri: judul + odometer tahun */}
              <div>
                <motion.p
                  className="mb-3 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.3em]"
                  style={{ color: ORANGE }}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: EASE }}
                >
                  <span className="h-px w-6" style={{ background: ORANGE }} />
                  {t({ id: "Pengalaman", en: "Experience" })}
                </motion.p>
                <motion.h2
                  id="experience-title"
                  className="text-[clamp(1.5rem,2.6vw,2.2rem)] font-medium text-white/90"
                  initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
                  whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, ease: EASE, delay: 0.1 }}
                >
                  {t({ id: "Mundur ke belakang.", en: "Looking back." })}
                </motion.h2>

                <div className="mt-6 flex items-center gap-5 sm:mt-10 lg:gap-7">
                  <motion.div
                    initial={{ opacity: 0, y: 40, filter: "blur(14px)" }}
                    whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease: EASE, delay: 0.2 }}
                  >
                    <Odometer year={year} ghostCols={ghostCols} />
                  </motion.div>

                  {/* progres: garis tumbuh + penanda tahun */}
                  <div className="flex flex-col items-center gap-3 self-stretch py-4">
                    <div className="relative w-[2px] flex-1 overflow-hidden rounded-full bg-white/10">
                      <motion.span
                        className="absolute inset-x-0 top-0 h-full origin-top rounded-full"
                        style={{ background: ORANGE, scaleY: bar }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold tabular-nums tracking-widest text-white/40">
                      {String(step + 1).padStart(2, "0")}/{String(years.length).padStart(2, "0")}
                    </span>
                  </div>
                </div>
              </div>

              {/* kanan: daftar pengalaman — tahun aktif menyala, sisanya meredup */}
              <div
                ref={windowRef}
                className="relative max-h-[44svh] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_7%,#000_90%,transparent)] lg:max-h-[calc(100svh-14rem)]"
              >
              <motion.ul
                ref={listRef}
                className="relative border-b border-white/10 py-3"
                animate={{ y: listY }}
                transition={{ duration: 0.9, ease: EASE }}
              >
                {items.map((item, i) => (
                  <Item
                    key={item.id ?? `${item.position}-${i}`}
                    item={item}
                    index={i}
                    lit={yearOf(item.period) === year}
                    current={i === firstLit}
                  />
                ))}
              </motion.ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
