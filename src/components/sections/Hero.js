"use client";

import Image from "next/image";
import { Space_Grotesk } from "next/font/google";
import { useEffect, useState } from "react";
import {
  MotionConfig,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import {
  IconApi,
  IconArrowsExchange,
  IconBrandGit,
  IconBug,
  IconChevronDown,
  IconChevronRight,
  IconCloud,
  IconCode,
  IconDatabase,
  IconDeviceMobile,
  IconFiles,
  IconFileTypeJs,
  IconGitBranch,
  IconPalette,
  IconPencil,
  IconPlayerPlay,
  IconPointerFilled,
  IconPuzzle,
  IconSearch,
  IconSettings,
  IconTerminal2,
} from "@tabler/icons-react";

const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });

const EASE = [0.22, 1, 0.36, 1];
const ORANGE = "#EE4D1B";

const FIELDS = [
  { Icon: IconCode, label: "/Fullstack Web/", full: true },
  { Icon: IconPalette, label: "/UI-UX Design/" },
  { Icon: IconPencil, label: "/Research & Writing/" },
];

const TREE = [
  { d: 0, open: true, name: "web-zolla" },
  { d: 1, open: true, name: "src" },
  { d: 2, open: true, name: "components" },
  { d: 3, file: true, name: "Hero.js", active: true },
  { d: 3, file: true, name: "Navbar.js" },
  { d: 3, file: true, name: "Footer.js" },
  { d: 2, open: false, name: "app" },
  { d: 1, open: false, name: "public" },
  { d: 1, file: true, name: "package.json" },
  { d: 1, file: true, name: "README.md" },
];

// Nilai awal sama di server & browser supaya tidak hydration mismatch.
function useSafeReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const on = (e) => setReduce(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduce;
}

/* ---------------- potongan kecil ---------------- */

function RiseLine({ text, delay }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]" aria-hidden="true">
      <motion.span
        className="block"
        initial={{ y: "110%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 0.9, ease: EASE, delay }}
      >
        {text}
      </motion.span>
    </span>
  );
}

function Handle({ className }) {
  return (
    <span
      className={`absolute h-[9px] w-[9px] border bg-white ${className}`}
      style={{ borderColor: ORANGE }}
    />
  );
}

/** Label "Software Engineer" yang diketik ulang di dalam kotak seleksi. */
function TypedLabel({ reduce }) {
  const full = "Software\nEngineer";
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduce) {
      setN(full.length);
      return;
    }
    const done = n >= full.length;
    const t = setTimeout(
      () => setN((v) => (v >= full.length ? 0 : v + 1)),
      n === 0 ? 400 : done ? 5000 : 80,
    );
    return () => clearTimeout(t);
  }, [n, reduce, full.length]);
  const [a, b = ""] = full.slice(0, n).split("\n");
  return (
    <div className="relative border border-dashed px-2 py-1" style={{ borderColor: ORANGE }}>
      <Handle className="-left-[5px] -top-[5px]" />
      <Handle className="-right-[5px] -top-[5px]" />
      <Handle className="-bottom-[5px] -left-[5px]" />
      <Handle className="-bottom-[5px] -right-[5px]" />
      <p
        className="min-h-[2.3em] min-w-[7.2em] text-[22px] font-bold leading-[1.05] tracking-tight"
        style={{ color: ORANGE, textShadow: "1.5px 1.5px 0 #fff" }}
      >
        {a}
        {n <= 8 && <Caret />}
        <br />
        {b}
        {n > 8 && <Caret />}
      </p>
    </div>
  );
}

function Caret() {
  return (
    <span className="ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[2px] animate-[caret_1s_steps(1)_infinite] bg-neutral-900" />
  );
}

function Swatches() {
  const [swap, setSwap] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setSwap((v) => !v)}
      aria-label="Tukar warna"
      className="relative block h-[74px] w-[74px]"
    >
      <motion.span
        animate={{ x: swap ? 22 : 0, y: swap ? 22 : 0, zIndex: swap ? 1 : 2 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="absolute left-0 top-0 h-12 w-12 border-2 border-white shadow"
        style={{ background: ORANGE }}
      />
      <motion.span
        animate={{ x: swap ? -22 : 0, y: swap ? -22 : 0, zIndex: swap ? 2 : 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="absolute bottom-0 right-0 h-12 w-12 border-2 border-white bg-neutral-700 shadow"
      />
      <IconArrowsExchange size={16} className="absolute -right-5 -top-1 text-neutral-700" />
    </button>
  );
}

/* ---------------- Hero ---------------- */

export default function Hero({ onOpenCV }) {
  const reduce = useSafeReducedMotion();

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 18 });
  const sy = useSpring(my, { stiffness: 50, damping: 18 });
  useEffect(() => {
    if (reduce || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [reduce, mx, my]);
  const nearX = useTransform(sx, (v) => v * 12);
  const nearY = useTransform(sy, (v) => v * 8);
  const farX = useTransform(sx, (v) => v * -6);
  const farY = useTransform(sy, (v) => v * -4);

  const fadeUp = (delay, y = 16) => ({
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: EASE, delay },
  });
  const pop = (delay) => ({
    initial: { opacity: 0, scale: 0.6 },
    animate: { opacity: 1, scale: 1 },
    transition: { type: "spring", stiffness: 260, damping: 18, delay },
  });

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="home"
        className={`${grotesk.className} relative isolate w-full overflow-hidden bg-[#EEEEEE] pb-14 pt-24 text-neutral-800 sm:pt-28`}
      >
        <h1 className="sr-only">Zolla Perdana — Software Engineer</h1>

        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mt-4 grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-6">
            {/* ================= KIRI ================= */}
            <div>
              <div className="grid items-start gap-5 sm:grid-cols-[auto_1fr]">
                <div className="text-[clamp(3rem,6vw,4.6rem)] font-bold leading-[0.95] tracking-[-0.04em] text-neutral-800">
                  <RiseLine text="Zolla" delay={0.3} />
                  <RiseLine text="Perdana" delay={0.42} />
                </div>
                <motion.p {...fadeUp(0.7)} className="text-[15px] leading-snug text-neutral-700 sm:pt-2">
                  &ldquo;Halo, saya Zolla, software engineer dan mahasiswa TRPL di
                  Sekolah Vokasi IPB University. Saya senang membangun website
                  &amp; aplikasi yang rapi — dari UI/UX sampai backend.&rdquo;
                </motion.p>
              </div>
              <motion.p {...fadeUp(0.85)} className="mt-5 text-[14px] leading-snug text-neutral-600">
                Pengalaman di kompetisi nasional, riset, dan menulis membuat saya
                terbiasa berpikir analitis dan menyampaikan ide dengan jelas —
                jadi produk yang saya bangun bukan cuma jalan, tapi juga tepat
                sasaran.
              </motion.p>

              {/* Tech field */}
              <motion.h2 {...fadeUp(1)} className="mt-9 text-[30px] font-bold tracking-tight text-neutral-800">
                Tech field
              </motion.h2>
              <div className="mt-4 grid grid-cols-1 gap-x-10 gap-y-4 sm:grid-cols-2">
                {FIELDS.map(({ Icon, label, full }, i) => (
                  <motion.div
                    key={label}
                    {...fadeUp(1.1 + i * 0.08)}
                    className={`group flex items-center gap-3 ${full ? "sm:col-span-2" : ""}`}
                  >
                    <span
                      className="grid h-10 w-10 place-items-center text-white transition-transform group-hover:-rotate-6 group-hover:scale-110"
                      style={{ background: ORANGE }}
                    >
                      <Icon size={22} />
                    </span>
                    <span className="text-[15px] font-medium italic text-neutral-800">{label}</span>
                  </motion.div>
                ))}
              </div>

              <motion.div {...fadeUp(1.4)} className="mt-9">
                <button
                  type="button"
                  onClick={onOpenCV}
                  className="group inline-flex items-center gap-3 px-5 py-3 text-[14px] font-bold text-white transition-[filter] hover:brightness-110"
                  style={{ background: ORANGE }}
                >
                  <IconPlayerPlay size={16} />
                  Run Zolla.cv
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </button>
              </motion.div>
            </div>

            {/* ================= KANAN: kanvas ala IDE ================= */}
            <div className="relative mx-auto h-[560px] w-full max-w-[520px] sm:h-[660px]">
              {/* kotak seleksi + foto */}
              <div className="absolute inset-y-0 left-[16%] right-[6%]">
                <motion.div
                  className="absolute inset-0 border-[1.5px]"
                  style={{ borderColor: ORANGE }}
                  initial={{ clipPath: "inset(0 100% 100% 0)" }}
                  animate={{ clipPath: "inset(0 0% 0% 0)" }}
                  transition={{ duration: 1, ease: EASE, delay: 0.4 }}
                />
                {[
                  "-left-[5px] -top-[5px]", "left-1/2 -top-[5px] -translate-x-1/2", "-right-[5px] -top-[5px]",
                  "-left-[5px] top-1/2 -translate-y-1/2", "-right-[5px] top-1/2 -translate-y-1/2",
                  "-bottom-[5px] -left-[5px]", "-bottom-[5px] left-1/2 -translate-x-1/2", "-bottom-[5px] -right-[5px]",
                ].map((c, i) => (
                  <motion.span key={c} {...pop(1 + i * 0.04)} className={`absolute ${c}`}>
                    <Handle className="relative block" />
                  </motion.span>
                ))}
                {/* kontrol jendela */}
                <motion.div {...fadeUp(1.2, -6)} className="absolute -top-[30px] right-1 flex gap-2 text-[13px] font-bold" style={{ color: ORANGE }}>
                  <span>—</span>
                  <span className="mt-[3px] block h-[11px] w-[11px] border-[1.5px]" style={{ borderColor: ORANGE }} />
                  <span>✕</span>
                </motion.div>

                <motion.div
                  className="absolute inset-0"
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.1, ease: EASE, delay: 0.6 }}
                >
                  <span className="absolute bottom-2 left-1/2 h-6 w-3/4 -translate-x-1/2 rounded-[50%] bg-black/15 blur-md" />
                  <Image
                    src="/img/hero/zolla.webp"
                    alt="Zolla Perdana"
                    fill
                    priority
                    sizes="(min-width: 1024px) 420px, 80vw"
                    className="object-contain object-bottom"
                  />
                </motion.div>
              </div>

              {/* activity bar ala IDE (pengganti toolbox) */}
              <motion.div className="absolute left-[8%] top-[13%] z-20 hidden sm:block" style={{ x: farX, y: farY }}>
                <motion.div {...fadeUp(1.3)} className="w-[56px] rounded-sm bg-[#2b2b2b] p-1.5 shadow-xl">
                  <div className="mb-1.5 flex justify-end gap-[2px]">
                    <span className="h-1 w-1 rounded-full bg-neutral-500" />
                    <span className="h-1 w-1 rounded-full bg-neutral-500" />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-neutral-300">
                    {[IconFiles, IconSearch, IconGitBranch, IconBug, IconPuzzle, IconTerminal2, IconPlayerPlay, IconSettings].map(
                      (Icon, i) => (
                        <span
                          key={i}
                          className={`grid h-[20px] place-items-center rounded-[2px] ${i === 0 ? "text-white" : ""}`}
                          style={i === 0 ? { background: ORANGE } : undefined}
                        >
                          <Icon size={13} />
                        </span>
                      ),
                    )}
                  </div>
                </motion.div>
              </motion.div>

              {/* panel Explorer (pengganti panel Layers) */}
              <motion.div className="absolute -right-2 top-[6%] z-20 hidden sm:block" style={{ x: nearX, y: nearY }}>
                <motion.div {...fadeUp(1.4)} className="w-[150px] bg-[#555] text-[9.5px] text-neutral-100 shadow-xl">
                  <p className="border-b border-neutral-400/40 px-2 py-1 text-center text-[11px] font-semibold">Explorer</p>
                  <ul className="py-1">
                    {TREE.map((t, i) => (
                      <motion.li
                        key={t.name}
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: 1.6 + i * 0.06 }}
                        className="flex items-center gap-1 py-[1.5px] pr-2"
                        style={{
                          paddingLeft: 6 + t.d * 8,
                          background: t.active ? "rgba(238,77,27,0.9)" : undefined,
                        }}
                      >
                        <span className="h-2 w-2 shrink-0 border border-neutral-300/70" />
                        {t.file ? (
                          <IconFileTypeJs size={10} className={t.active ? "text-white" : "text-amber-300"} />
                        ) : t.open ? (
                          <IconChevronDown size={9} />
                        ) : (
                          <IconChevronRight size={9} />
                        )}
                        <span className="truncate">{t.name}</span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              </motion.div>

              {/* label Software Engineer */}
              <motion.div className="absolute left-0 top-[34%] z-30" style={{ x: nearX, y: nearY }}>
                <motion.div
                  initial={{ opacity: 0, rotate: 0, scale: 0.8 }}
                  animate={{ opacity: 1, rotate: -8, scale: 1 }}
                  transition={{ duration: 0.8, ease: EASE, delay: 1.5 }}
                >
                  <TypedLabel reduce={reduce} />
                </motion.div>
              </motion.div>

              {/* garis git (pengganti garis pen tool) */}
              <div className="absolute left-[-6%] top-[30%] z-10 hidden h-[44%] w-[26%] sm:block">
                <motion.span {...pop(1.6)} className="absolute left-7 -top-10 block -rotate-12 text-neutral-800">
                  <IconBrandGit size={40} stroke={1.6} />
                </motion.span>
                <svg viewBox="0 0 100 260" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
                  <motion.path
                    d="M30 0 C 110 40, 110 130, 60 180 S 40 250, 70 262"
                    stroke={ORANGE}
                    strokeWidth="1.4"
                    vectorEffect="non-scaling-stroke"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.4, ease: EASE, delay: 1.7 }}
                  />
                </svg>
                {[
                  ["38%", "4%"],
                  ["90%", "34%"],
                  ["62%", "68%"],
                ].map(([l, t], i) => (
                  <motion.span
                    key={i}
                    {...pop(2 + i * 0.15)}
                    className="absolute block h-[10px] w-[10px] -translate-x-1/2 -translate-y-1/2 border bg-white"
                    style={{ left: l, top: t, borderColor: ORANGE }}
                  />
                ))}
              </div>

              {/* scrollbar vertikal */}
              <motion.div
                {...fadeUp(1.6)}
                className="absolute left-[11%] top-[47%] z-10 hidden h-[56px] w-[9px] border bg-white sm:block"
                style={{ borderColor: ORANGE }}
              >
                <span className="absolute inset-x-[2px] top-[18px] h-5" style={{ background: ORANGE }} />
              </motion.div>

              {/* swatch warna */}
              <motion.div className="absolute left-[2%] top-[68%] z-20 hidden sm:block" style={{ x: farX, y: farY }}>
                <motion.div {...pop(2.1)}>
                  <Swatches />
                </motion.div>
              </motion.div>

              {/* titik oranye & kursor */}
              <motion.div {...fadeUp(1.8)} className="absolute right-[1%] top-[44%] z-20 hidden flex-col gap-1.5 sm:flex">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-2 w-2 rounded-full" style={{ background: ORANGE }} />
                ))}
              </motion.div>
              <motion.div className="absolute right-[-3%] top-[51%] z-30 hidden sm:block" {...pop(2)}>
                <span className="hero-cursor block">
                  <IconPointerFilled size={30} className="-scale-x-100 text-white drop-shadow-[0_0_1px_#000] [&_path]:stroke-neutral-900" />
                </span>
              </motion.div>

              {/* grid ikon oranye */}
              <motion.div className="absolute -right-3 top-[58%] z-20 hidden grid-cols-2 gap-1.5 sm:grid" style={{ x: nearX, y: nearY }}>
                {[IconDatabase, IconCloud, IconApi, IconDeviceMobile, IconBrandGit, IconCode].map((Icon, i) => (
                  <motion.span
                    key={i}
                    {...pop(2.1 + i * 0.05)}
                    className="grid h-9 w-9 place-items-center border-2 border-white text-white shadow"
                    style={{ background: ORANGE }}
                  >
                    <Icon size={17} />
                  </motion.span>
                ))}
              </motion.div>

              {/* scrollbar horizontal */}
              <motion.div
                {...fadeUp(1.9)}
                className="absolute -bottom-6 left-[30%] right-[4%] flex h-[9px] items-center border bg-white"
                style={{ borderColor: ORANGE }}
              >
                <span className="ml-[8%] h-[5px] w-[18%] border bg-white" style={{ borderColor: ORANGE }} />
                <span className="ml-auto mr-1 h-0 w-0 border-y-[3px] border-l-[5px] border-y-transparent" style={{ borderLeftColor: ORANGE }} />
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
