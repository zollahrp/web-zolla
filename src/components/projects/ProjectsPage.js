"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bebas_Neue, Space_Grotesk } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { IoArrowBack, IoSearch, IoClose } from "react-icons/io5";
import ProjectsList from "@/components/projects/ProjectsList";
import { useLocale, useT, localHref, translateCategory } from "@/lib/i18n";
import { returnPath } from "@/lib/returnScroll";

const display = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });

const ORANGE = "#EE4D1B";
const EASE = [0.16, 1, 0.3, 1];
const ALL = "__all__";

const MONTHS = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];
// nilai urut dari tanggal terakhir di teks, mis. "Mei 2025 - Juni 2025" → Juni 2025
function dateValue(d = "") {
  const parts = [...String(d).toLowerCase().matchAll(/([a-z]+)\s+(\d{4})/g)];
  const last = parts.at(-1);
  if (!last) return Number(String(d).match(/\d{4}/)?.[0] ?? 0) * 12;
  return Number(last[2]) * 12 + Math.max(0, MONTHS.indexOf(last[1]));
}

const catsOf = (p) => (Array.isArray(p.category) ? p.category : [p.category].filter(Boolean));

export default function ProjectsPage() {
  const router = useRouter();
  const locale = useLocale();
  const t = useT();

  const [projects, setProjects] = useState(null); // null = memuat
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let alive = true;
    fetch("/api/portfolio")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!alive) return;
        const list = Array.isArray(data) ? data : [];
        setProjects([...list].sort((a, b) => dateValue(b.date) - dateValue(a.date)));
      })
      .catch(() => alive && setProjects([]));
    return () => {
      alive = false;
    };
  }, []);

  // kategori diambil dari data (urut dari yang paling banyak), jadi kategori baru otomatis muncul
  const categories = useMemo(() => {
    const count = new Map();
    (projects || []).forEach((p) => catsOf(p).forEach((c) => count.set(c, (count.get(c) || 0) + 1)));
    return [...count.entries()].sort((a, b) => b[1] - a[1]);
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (projects || []).filter((p) => {
      const matchCat = category === ALL || catsOf(p).includes(category);
      const haystack = [p.title, p.desc, p.title_en, p.desc_en, ...(p.tech || []), ...catsOf(p)].join(" ").toLowerCase();
      return matchCat && (!q || haystack.includes(q));
    });
  }, [projects, category, query]);

  const total = String(projects?.length ?? 0).padStart(2, "0");

  return (
    <MotionConfig reducedMotion="user">
      <section className={`${grotesk.className} relative min-h-screen overflow-hidden bg-[#F3F5F9] pb-24 pt-28 sm:pt-32`}>
        {/* grid & cahaya latar, senada dengan beranda */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-60 [mask-image:radial-gradient(ellipse_at_top_left,#000_15%,transparent_70%)]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(10,15,28,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(10,15,28,0.06) 1px,transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full blur-[120px]"
          style={{ background: ORANGE, opacity: 0.12 }}
        />

        <div className="relative mx-auto max-w-screen-xl px-5 sm:px-8 lg:px-16">
          {/* kembali */}
          <motion.button
            type="button"
            onClick={() => router.push(returnPath() ?? localHref("/", locale))}
            className="group mb-10 inline-flex items-center gap-2 rounded-full border border-neutral-900/15 px-4 py-2 text-[13px] font-semibold text-neutral-900 transition-colors duration-300 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <IoArrowBack className="transition-transform duration-300 group-hover:-translate-x-0.5" />
            {t({ id: "Kembali", en: "Back" })}
          </motion.button>

          {/* judul */}
          <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,380px)] lg:items-end">
            <div>
              <motion.p
                className="mb-3 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.3em]"
                style={{ color: ORANGE }}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.05 }}
              >
                <span className="h-px w-6" style={{ background: ORANGE }} />
                {t({ id: "Arsip proyek", en: "Project archive" })}
              </motion.p>
              <h1
                className={`${display.className} flex flex-wrap items-baseline gap-x-[0.22em] text-[clamp(3.2rem,7vw,6.2rem)] leading-[0.88] text-neutral-900`}
              >
                {t({ id: ["Semua", "Proyek"], en: ["All", "Projects"] }).map((w, i) => (
                  <span key={w} className="inline-block overflow-hidden pb-1">
                    <motion.span
                      className="inline-block"
                      initial={{ y: "105%", filter: "blur(8px)" }}
                      animate={{ y: "0%", filter: "blur(0px)" }}
                      transition={{ duration: 1, ease: EASE, delay: 0.1 + i * 0.08 }}
                    >
                      {w}
                    </motion.span>
                  </span>
                ))}
                <span className="inline-block overflow-hidden pb-1">
                  <motion.span
                    className="inline-block text-neutral-300"
                    initial={{ y: "105%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 1, ease: EASE, delay: 0.3 }}
                  >
                    ({total})
                  </motion.span>
                </span>
              </h1>
            </div>
            <motion.p
              className="max-w-md text-[15px] leading-relaxed text-neutral-500 lg:pb-3"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.3 }}
            >
              {t({
                id: "Kumpulan website, aplikasi mobile, desain UI/UX, tulisan, dan karya digital lain yang saya rancang untuk menghadirkan solusi nyata melalui teknologi.",
                en: "A collection of websites, mobile apps, UI/UX designs, writing, and other digital work I've built to solve real problems with technology.",
              })}
            </motion.p>
          </div>

          {/* filter + cari */}
          <motion.div
            className="mt-10 flex flex-col gap-4 border-y border-neutral-900/10 py-4 sm:mt-14 lg:flex-row lg:items-center lg:justify-between"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.4 }}
          >
            <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
              <FilterPill active={category === ALL} onClick={() => setCategory(ALL)} count={projects?.length}>
                {t({ id: "Semua", en: "All" })}
              </FilterPill>
              {categories.map(([c, n]) => (
                <FilterPill key={c} active={category === c} onClick={() => setCategory(c)} count={n}>
                  {translateCategory(c, locale)}
                </FilterPill>
              ))}
            </div>

            <label className="group relative flex w-full items-center lg:w-72">
              <IoSearch className="pointer-events-none absolute left-4 z-10 text-neutral-400 transition-colors group-focus-within:text-neutral-900" size={18} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t({ id: "Cari proyek, teknologi…", en: "Search projects, tech…" })}
                className="w-full rounded-full border border-neutral-900/15 bg-white/70 py-2.5 pl-11 pr-10 text-[14px] text-neutral-900 outline-none backdrop-blur transition focus:border-neutral-900 focus:bg-white"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={t({ id: "Hapus pencarian", en: "Clear search" })}
                  className="absolute right-3 grid h-6 w-6 place-items-center rounded-full text-neutral-500 hover:bg-neutral-900 hover:text-white"
                >
                  <IoClose size={14} />
                </button>
              )}
            </label>
          </motion.div>

          {/* daftar */}
          <div className="mt-10 sm:mt-14">
            {projects === null ? (
              <Skeleton />
            ) : (
              <AnimatePresence mode="wait">
                {filtered.length ? (
                  <ProjectsList key={`${category}|${query}`} projects={filtered} />
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded-2xl border border-dashed border-neutral-900/15 py-20 text-center"
                  >
                    <p className={`${display.className} text-4xl text-neutral-300`}>
                      {t({ id: "Belum ada yang cocok", en: "Nothing matches yet" })}
                    </p>
                    <p className="mt-2 text-sm text-neutral-500">
                      {t({ id: "Coba kata kunci atau kategori lain.", en: "Try another keyword or category." })}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

function FilterPill({ active, onClick, count, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition-colors duration-300 ${
        active ? "bg-[#0A0F1C] text-white" : "border border-neutral-900/15 text-neutral-600 hover:border-neutral-900 hover:text-neutral-900"
      }`}
    >
      {children}
      {count != null && (
        <span className={`text-[11px] tabular-nums ${active ? "text-[#EE4D1B]" : "text-neutral-400"}`}>{count}</span>
      )}
    </button>
  );
}

function Skeleton() {
  return (
    <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[16/10] rounded-2xl bg-neutral-200" />
          <div className="mt-5 h-8 w-2/3 rounded bg-neutral-200" />
          <div className="mt-3 h-4 w-1/2 rounded bg-neutral-200" />
        </div>
      ))}
    </div>
  );
}
