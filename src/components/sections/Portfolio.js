"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Bebas_Neue, Space_Grotesk } from "next/font/google";
import {
  AnimatePresence,
  MotionConfig,
  motion,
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

// proyek pilihan, urut sesuai tampilan (dicocokkan dengan judul dari API)
const FEATURED = ["mauna", "gliso", "sikafa", "limbo", "lingkar hijau", "fishco"];
const SHORT = { mauna: "MAUNA", gliso: "Gliso" }; // judul panjang → nama singkat

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const yearOf = (d = "") => d.match(/\d{4}(?!.*\d{4})/)?.[0] ?? "";

function pickFeatured(all) {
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
function Card({ p, i, x, onEnter, onLeave }) {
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

  const cats = Array.isArray(p.category) ? p.category.join(" · ") : p.category;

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
        onMouseEnter={onEnter}
        onMouseLeave={onLeave}
        aria-label={`Lihat proyek ${p.short}`}
        className="group block origin-bottom outline-none sm:cursor-none"
        style={{ scale }}
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-200 shadow-[0_30px_60px_-30px_rgba(15,23,42,0.45)] ring-1 ring-black/5">
          {p.image?.[0] && (
            <motion.div className="absolute inset-0" style={{ scale: imgScale, x: imgX }}>
              <Image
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
            {p.short}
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

/* Kursor bulat oranye "Lihat Proyek ↗" yang mengikuti mouse di atas kartu */
function ViewCursor({ show, mx, my }) {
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
            className="-ml-14 -mt-14 grid h-28 w-28 place-items-center rounded-full text-center text-[12px] font-bold uppercase leading-tight tracking-wide text-white shadow-[0_18px_40px_-10px_rgba(238,77,27,0.8)]"
            style={{ background: ORANGE }}
            initial={{ scale: 0, rotate: -30, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0, rotate: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
          >
            Lihat
            <br />
            Proyek ↗
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function Portfolio() {
  const [projects, setProjects] = useState([]);
  const [hover, setHover] = useState(false);
  const [dist, setDist] = useState(0); // jarak geser horizontal (px)
  const trackRef = useRef(null);
  const rowRef = useRef(null);
  const mx = useMotionValue(-200);
  const my = useMotionValue(-200);

  useEffect(() => {
    let alive = true;
    fetch("/api/portfolio")
      .then((r) => (r.ok ? r.json() : []))
      .then((all) => alive && Array.isArray(all) && setProjects(pickFeatured(all)))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // ukur seberapa jauh galeri perlu digeser
  useIsoLayoutEffect(() => {
    const measure = () => {
      const row = rowRef.current;
      if (row) setDist(Math.max(0, row.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [projects.length]);

  useEffect(() => {
    const move = (e) => {
      mx.set(e.clientX);
      my.set(e.clientY);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [mx, my]);

  // section dikunci: scroll ke bawah = galeri geser ke kiri
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.6 });
  const x = useTransform(progress, (v) => -v * dist);

  // gelap (dari Skills) → terang: tirai gelap surut ke atas saat section masuk
  const { scrollYProgress: enter } = useScroll({ target: trackRef, offset: ["start end", "start start"] });
  const enterS = useSpring(enter, { stiffness: 45, damping: 22, mass: 1 });
  const veilMask = useTransform(enterS, (v) => {
    const top = 65 - 135 * v; // vh
    return `linear-gradient(to bottom, #000 ${top}vh, rgba(0,0,0,.6) ${top + 18}vh, rgba(0,0,0,.2) ${top + 40}vh, transparent ${top + 70}vh)`;
  });

  const count = String(projects.length || 6).padStart(2, "0");

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="portfolio"
        aria-labelledby="portfolio-title"
        className={`${grotesk.className} relative bg-[#F3F5F9]`}
      >
        <div ref={trackRef} className="relative" style={{ height: `calc(100vh + ${dist}px)` }}>
          <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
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
                  {["Proyek", "Pilihan"].map((w, i) => (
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
                href="/projects"
                className="group mb-2 hidden shrink-0 items-center gap-2 rounded-full border border-neutral-900/15 px-5 py-2.5 text-[13px] font-semibold text-neutral-900 transition-colors duration-300 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white sm:flex"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
              >
                Semua proyek
                <span className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
              </motion.a>
            </div>

            {/* galeri horizontal */}
            <motion.ul
              ref={rowRef}
              className="flex w-max items-start gap-[6vw] px-5 py-6 sm:gap-[4.5vw] sm:px-8 lg:px-16"
              style={{ x }}
            >
              {projects.map((p, i) => (
                <Card key={p.id} p={p} i={i} x={x} onEnter={() => setHover(true)} onLeave={() => setHover(false)} />
              ))}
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
          </div>

          {/* tirai gelap penyambung dari section Skills */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[110vh]"
            style={{ background: DARK, maskImage: veilMask, WebkitMaskImage: veilMask }}
          />
        </div>

        <ViewCursor show={hover} mx={mx} my={my} />
      </section>
    </MotionConfig>
  );
}
