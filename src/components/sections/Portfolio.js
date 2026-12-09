"use client";
import { useLandingData } from "@/components/LandingData";
import SkeletonImage from "@/components/ui/SkeletonImage";
import { localHref, translateCategory, useLocale, useT } from "@/lib/i18n";

import Link, { useLinkStatus } from "next/link";
import { rememberScroll } from "@/lib/returnScroll";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Bebas_Neue, Space_Grotesk } from "next/font/google";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

const display = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });

const ORANGE = "#EE4D1B";
const EASE = [0.16, 1, 0.3, 1];
const DARK = "#0A0F1C";

// cadangan proyek pilihan (dipakai kalau belum ada yang dicentang di dashboard)
const FEATURED = ["mauna", "gliso", "sikafa", "limbo", "lingkar hijau", "fishco"];
const SHORT = { mauna: "MAUNA", gliso: "Gliso" }; // judul panjang → nama singkat

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const yearOf = (d = "") => d.match(/\d{4}(?!.*\d{4})/)?.[0] ?? "";

function pickFeatured(all) {
  // dipilih dari dashboard (centang "Proyek Pilihan"), urut sesuai kolom featured_order
  const flagged = all.filter((p) => p.featured);
  if (flagged.length) {
    return flagged
      .sort((a, b) => (a.featured_order ?? 999) - (b.featured_order ?? 999))
      .map((p) => {
        const key = FEATURED.find((k) => p.title?.toLowerCase().includes(k));
        return { ...p, short: (key && SHORT[key]) ?? p.title };
      });
  }

  // cadangan kalau belum ada yang dicentang: daftar tetap di bawah
  const usable = all.filter((p) => !(Array.isArray(p.category) && p.category.includes("Tulisan")));
  const picked = FEATURED.map((key) => {
    const p = usable.find((x) => x.title?.toLowerCase().includes(key));
    return p && { ...p, short: SHORT[key] ?? p.title };
  }).filter(Boolean);
  // kalau ada yang tidak ketemu, lengkapi dengan proyek lain
  for (const p of usable) {
    if (picked.length >= 6) break;
    if (!picked.some((x) => x.id === p.id)) picked.push({ ...p, short: p.title });
  }
  return picked;
}

/* Kartu: membesar saat di tengah layar, gambar di dalamnya sedikit zoom-out (parallax) */
function Card({ p, i, x }) {
  const locale = useLocale();
  const t = useT();
  // judul Inggris dari dashboard (title_en) kalau diisi; kalau tidak, nama singkat
  const name = locale === "en" && p.title_en?.trim() ? p.title_en : p.short;
  const ref = useRef(null);
  const center0 = useRef(0); // posisi tengah kartu saat x = 0
  const vw = useRef(1440);

  useIsoLayoutEffect(() => {
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      center0.current = r.left + r.width / 2 - x.get();
      vw.current = window.innerWidth;
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [x]);

  // 0 = tepat di tengah layar, 1 = jauh
  const dist = useTransform(x, (v) => {
    const d = Math.abs(center0.current + v - vw.current / 2);
    return Math.min(1, d / (vw.current * 0.55));
  });
  const scale = useTransform(dist, [0, 1], [1.1, 0.9]);
  const imgScale = useTransform(dist, [0, 1], [1, 1.22]);
  const imgX = useTransform(x, (v) => {
    const d = center0.current + v - vw.current / 2;
    return `${Math.max(-8, Math.min(8, (-d / vw.current) * 12))}%`;
  });
  const meta = useTransform(dist, [0, 0.6], [1, 0.55]);

  const cats = (Array.isArray(p.category) ? p.category : [p.category].filter(Boolean))
    .map((c) => translateCategory(c, locale))
    .join(" · ");

  return (
    <motion.li
      ref={ref}
      className="w-[78vw] shrink-0 sm:w-[min(34vw,480px)]"
      initial={{ opacity: 0, y: 60, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true }}
      transition={{ duration: 1.1, ease: EASE, delay: 0.1 + i * 0.08 }}
    >
      <motion.a
        href={p.link || "#"}
        target="_blank"
        rel="noopener noreferrer"
        data-project-card
        aria-label={`${t({ id: "Lihat proyek", en: "View project" })} ${name}`}
        className="group block origin-bottom outline-none sm:cursor-none"
        style={{ scale }}
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-200 shadow-[0_30px_60px_-30px_rgba(15,23,42,0.45)] ring-1 ring-black/5">
          {p.image?.[0] && (
            <motion.div className="absolute inset-0" style={{ scale: imgScale, x: imgX }}>
              <SkeletonImage
                src={p.image[0]}
                alt={p.title}
                fill
                sizes="(max-width: 640px) 80vw, 480px"
                className="object-cover"
              />
            </motion.div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        </div>
        <motion.div className="mt-4 flex items-end justify-between gap-4" style={{ opacity: meta }}>
          <h3 className={`${display.className} truncate text-[clamp(1.9rem,2.8vw,2.8rem)] leading-none text-neutral-900`}>
            {name}
          </h3>
          <p className="shrink-0 pb-1 text-[12px] font-medium text-neutral-500">
            {cats}
            {yearOf(p.date) && ` · ${yearOf(p.date)}`}
          </p>
        </motion.div>
      </motion.a>
    </motion.li>
  );
}

/* Kartu kosong berkilau selama daftar proyek diambil */
function SkeletonCard() {
  return (
    <li className="w-[78vw] shrink-0 sm:w-[min(34vw,480px)]" aria-hidden>
      <div className="skeleton aspect-[4/3] rounded-2xl" />
      <div className="mt-4 flex items-end justify-between gap-4">
        <span className="skeleton h-9 w-1/2 rounded-md" />
        <span className="skeleton mb-1 h-3 w-24 rounded-full" />
      </div>
    </li>
  );
}

/* Petak penutup galeri: ajakan "Lihat semua proyek" di ujung kanan */
function AllProjectsTile({ i }) {
  const t = useT();
  const locale = useLocale();
  return (
    <motion.li
      className="w-[78vw] shrink-0 sm:w-[min(30vw,420px)]"
      initial={{ opacity: 0, y: 60, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true }}
      transition={{ duration: 1.1, ease: EASE, delay: 0.1 + i * 0.08 }}
    >
      <Link
        href={localHref("/projects", locale)}
        onClick={rememberScroll}
        className="group relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-2xl bg-[#0A0F1C] p-7 text-white shadow-[0_30px_60px_-30px_rgba(15,23,42,0.45)] outline-none sm:p-9"
      >
        <span
          aria-hidden
          className="absolute inset-0 origin-bottom scale-y-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
          style={{ background: ORANGE }}
        />
        <span
          aria-hidden
          className="glow-orange absolute -right-[134px] -top-[134px] h-[364px] w-[364px] opacity-[0.35] transition-opacity duration-700 group-hover:opacity-0"
        />
        <span className="relative flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.3em] text-white/55 transition-colors duration-500 group-hover:text-white/85">
          <span className="h-px w-6 bg-current" />
          {t({ id: "Arsip proyek", en: "Project archive" })}
        </span>
        <span className="relative flex items-end justify-between gap-4">
          <span className={`${display.className} text-[clamp(2.6rem,4.2vw,4.2rem)] leading-[0.88]`}>
            {t({ id: "Lihat semua", en: "View all" })}
            <br />
            {t({ id: "proyek", en: "projects" })}
          </span>
          <TileArrow />
        </span>
      </Link>
    </motion.li>
  );
}

/* Panah di petak "Lihat semua": berubah jadi spinner selama halaman proyek dimuat */
function TileArrow() {
  const { pending } = useLinkStatus();
  return (
    <span
      className="grid h-14 w-14 shrink-0 place-items-center rounded-full text-xl text-white transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-45 group-hover:scale-110 group-hover:bg-white group-hover:text-neutral-900 sm:h-16 sm:w-16"
      style={{ background: ORANGE }}
    >
      {pending ? (
        <span aria-label="Memuat" className="h-6 w-6 animate-spin rounded-full border-[3px] border-current border-t-transparent" />
      ) : (
        "↗"
      )}
    </span>
  );
}

/* Kursor bulat "kaca": teks melingkar yang berputar pelan + tombol panah oranye di tengah */
const RING_TEXT = { id: "LIHAT PROYEK • LIHAT PROYEK • ", en: "VIEW PROJECT • VIEW PROJECT • " };

function ViewCursor({ show, mx, my }) {
  const t = useT();
  const x = useSpring(mx, { stiffness: 350, damping: 30, mass: 0.5 });
  const y = useSpring(my, { stiffness: 350, damping: 30, mass: 0.5 });
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[60] hidden sm:block"
      style={{ x, y }}
    >
      <AnimatePresence>
        {show && (
          <motion.div
            className="relative -ml-[60px] -mt-[60px] h-[120px] w-[120px] rounded-full border border-white/25 bg-[#0A0F1C]/35 shadow-[0_20px_50px_-20px_rgba(10,15,28,0.7),inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-md"
            initial={{ scale: 0, opacity: 0, rotate: -60 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0, rotate: 60, transition: { duration: 0.25, ease: EASE } }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
          >
            {/* teks melingkar */}
            <motion.svg
              viewBox="0 0 120 120"
              className="absolute inset-0 h-full w-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 10, ease: "linear", repeat: Infinity }}
            >
              <defs>
                <path id="view-ring" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
              </defs>
              <text className="fill-white text-[10.5px] font-semibold" style={{ letterSpacing: "0.32em" }}>
                <textPath href="#view-ring" textLength="270" lengthAdjust="spacing">
                  {t(RING_TEXT)}
                </textPath>
              </text>
            </motion.svg>

            {/* tombol tengah */}
            <motion.span
              className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[17px] font-bold text-white shadow-[0_8px_20px_-6px_rgba(238,77,27,0.9)]"
              style={{ background: ORANGE }}
              initial={{ scale: 0.4 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 18, delay: 0.05 }}
            >
              ↗
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function Portfolio() {
  const t = useT();
  const locale = useLocale();
  const server = useLandingData("portfolio"); // dari server (null = tidak ada → ambil sendiri)
  const [projectsRaw, setProjects] = useState(() => (server ? pickFeatured(server) : null)); // null = masih memuat
  const loadingProjects = projectsRaw === null;
  const projects = projectsRaw || [];
  const [hover, setHover] = useState(false);
  const [dist, setDist] = useState(0); // jarak geser horizontal (px)
  const trackRef = useRef(null);
  const rowRef = useRef(null);
  const mx = useMotionValue(-200);
  const my = useMotionValue(-200);

  useEffect(() => {
    if (server) return; // sudah ada dari server
    let alive = true;
    fetch("/api/portfolio")
      .then((r) => (r.ok ? r.json() : []))
      .then((all) => alive && Array.isArray(all) && setProjects(pickFeatured(all)))
      .catch(() => alive && setProjects([]));
    return () => {
      alive = false;
    };
  }, [server]);

  // ukur seberapa jauh galeri perlu digeser
  useIsoLayoutEffect(() => {
    const measure = () => {
      const row = rowRef.current;
      if (row) setDist(Math.max(0, row.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [projects.length, loadingProjects]);

  // hover dicek dari elemen di bawah kursor, juga saat scroll (mouse diam tapi kartu bergeser),
  // supaya label tidak "nyangkut" di section lain
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const el = document.elementFromPoint(mx.get(), my.get());
      setHover(!!el?.closest("[data-project-card]"));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      mx.set(e.clientX);
      my.set(e.clientY);
      schedule();
    };
    const leave = () => setHover(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("scroll", schedule, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", schedule);
      document.documentElement.removeEventListener("mouseleave", leave);
    };
  }, [mx, my]);

  // section dikunci: scroll ke bawah = galeri geser ke kiri
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.6 });
  const x = useTransform(progress, (v) => -v * dist);

  // gelap (dari Skills) → terang: section terang naik seperti "lembaran" — sudut atas
  // membulat & sedikit menyempit, lalu melebar penuh saat mendekati atas layar.
  // (Skills di belakangnya sekaligus tenggelam, lihat Skills.js.)
  const { scrollYProgress: enter } = useScroll({ target: trackRef, offset: ["start end", "start start"] });
  const enterS = useSpring(enter, { stiffness: 140, damping: 30, mass: 0.6 });
  const sheetInset = useTransform(enterS, [0, 0.85], [6, 0]); // % kiri-kanan
  const sheetRadius = useTransform(enterS, [0, 0.85], [96, 0]); // px sudut atas
  const sheetClip = useMotionTemplate`inset(0% ${sheetInset}% 0% ${sheetInset}% round ${sheetRadius}px ${sheetRadius}px 0px 0px)`;
  const contentY = useTransform(enterS, [0, 1], [120, 0]);
  const contentO = useTransform(enterS, [0.25, 0.7], [0, 1]);

  const count = String(projects.length || 6).padStart(2, "0");

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="portfolio"
        aria-labelledby="portfolio-title"
        className={`${grotesk.className} relative`}
        style={{ background: DARK }}
      >
        {/* lembaran terang yang naik menutupi Skills */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[#F3F5F9] will-change-[clip-path]"
          style={{ clipPath: sheetClip, WebkitClipPath: sheetClip }}
        />

        <div ref={trackRef} className="relative" style={{ height: `calc(100vh + ${dist}px)` }}>
          <motion.div
            className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden"
            style={{ y: contentY, opacity: contentO }}
          >
            <div className="mx-auto mb-8 flex w-full max-w-screen-xl items-end justify-between gap-6 px-5 sm:mb-12 sm:px-8 lg:px-16">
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
                  Portfolio
                </motion.p>
                <h2
                  id="portfolio-title"
                  className={`${display.className} flex flex-wrap items-baseline gap-x-[0.22em] text-[clamp(2.8rem,7vw,5.5rem)] leading-[0.9] text-neutral-900`}
                >
                  {t({ id: ["Proyek", "Pilihan"], en: ["Featured", "Projects"] }).map((w, i) => (
                    <span key={w} className="inline-block overflow-hidden pb-1">
                      <motion.span
                        className="inline-block"
                        initial={{ y: "105%", filter: "blur(8px)" }}
                        whileInView={{ y: "0%", filter: "blur(0px)" }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, ease: EASE, delay: 0.15 + i * 0.08 }}
                      >
                        {w}
                      </motion.span>
                    </span>
                  ))}
                  <span className="inline-block overflow-hidden pb-1">
                    <motion.span
                      className="inline-block text-neutral-300"
                      initial={{ y: "105%" }}
                      whileInView={{ y: "0%" }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, ease: EASE, delay: 0.35 }}
                    >
                      ({count})
                    </motion.span>
                  </span>
                </h2>
              </div>

              <motion.a
                href={localHref("/projects", locale)}
                onClick={rememberScroll}
                className="group mb-2 hidden shrink-0 items-center gap-2 rounded-full border border-neutral-900/15 px-5 py-2.5 text-[13px] font-semibold text-neutral-900 transition-colors duration-300 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white sm:flex"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
              >
                {t({ id: "Semua proyek", en: "All projects" })}
                <span className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
              </motion.a>
            </div>

            {/* galeri horizontal */}
            <motion.ul
              ref={rowRef}
              className="flex w-max items-start gap-[6vw] px-5 py-6 sm:gap-[4.5vw] sm:px-8 lg:px-16"
              style={{ x }}
            >
              {loadingProjects
                ? Array.from({ length: 4 }, (_, i) => <SkeletonCard key={i} />)
                : projects.map((p, i) => <Card key={p.id} p={p} i={i} x={x} />)}
              {projects.length > 0 && <AllProjectsTile i={projects.length} />}
            </motion.ul>

            {/* garis progres */}
            <div className="mx-auto mt-6 flex w-full max-w-screen-xl items-center gap-4 px-5 sm:mt-10 sm:px-8 lg:px-16">
              <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-neutral-900/10">
                <motion.span
                  className="absolute inset-0 origin-left rounded-full bg-neutral-900"
                  style={{ scaleX: progress }}
                />
              </div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-neutral-400">
                Scroll ↓
              </span>
            </div>
          </motion.div>
        </div>

        <ViewCursor show={hover} mx={mx} my={my} />
      </section>
    </MotionConfig>
  );
}
