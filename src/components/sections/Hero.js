"use client";
import { rememberScroll } from "@/lib/returnScroll";
import { localHref, useLocale, useT } from "@/lib/i18n";

import Image from "next/image";
import Link from "next/link";
import { Space_Grotesk } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import {
  MotionConfig,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useInView,
} from "motion/react";
import {
  IconApi,
  IconArrowsExchange,
  IconBraces,
  IconBrain,
  IconBrandGit,
  IconBrandPython,
  IconBrandTypescript,
  IconBug,
  IconChevronDown,
  IconChevronRight,
  IconCloud,
  IconCode,
  IconDatabase,
  IconDeviceMobile,
  IconDots,
  IconFiles,
  IconFolder,
  IconFolderOpen,
  IconGitBranch,
  IconMarkdown,
  IconNotebook,
  IconPalette,
  IconPencil,
  IconPlayerPlay,
  IconPointerFilled,
  IconPuzzle,
  IconScan,
  IconSearch,
  IconSettings,
  IconSitemap,
  IconTerminal2,
} from "@tabler/icons-react";

const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });

// kurva "expo out" yang lembut — dipakai hampir di semua animasi
const EASE = [0.16, 1, 0.3, 1];
const EASE_IN_OUT = [0.65, 0, 0.35, 1];
const ORANGE = "#EE4D1B";
const SOFT = { stiffness: 40, damping: 20, mass: 0.8 };

const FIELDS = [
  { Icon: IconCode, label: "/Fullstack Web/" },
  { Icon: IconDeviceMobile, label: "/Mobile Development/" },
  { Icon: IconBrain, label: "/AI & Machine Learning/" },
  { Icon: IconScan, label: "/Computer Vision/" },
  { Icon: IconPalette, label: "/UI-UX Design/" },
  { Icon: IconSitemap, label: "/System Analysis/" },
  // { Icon: IconPencil, label: "/Research & Writing/" },
];

// struktur proyek yang umum dipakai: app Next.js + folder ML
const TREE = [
  { d: 0, kind: "folder", open: true, name: "src" },
  { d: 1, kind: "folder", open: true, name: "app" },
  { d: 2, kind: "ts", name: "layout.tsx" },
  { d: 2, kind: "ts", name: "page.tsx", git: "M" },
  { d: 1, kind: "folder", open: true, name: "components" },
  { d: 2, kind: "ts", name: "Hero.tsx", git: "M" },
  { d: 1, kind: "folder", open: false, name: "lib" },
  { d: 0, kind: "folder", open: true, name: "ml" },
  { d: 1, kind: "py", name: "model.py", git: "U" },
  { d: 1, kind: "nb", name: "train.ipynb", git: "U" },
  { d: 0, kind: "json", name: "package.json" },
  { d: 0, kind: "md", name: "README.md" },
];
const ACTIVE_CYCLE = ["Hero.tsx", "page.tsx", "model.py", "train.ipynb", "README.md"];

const FILE_ICON = {
  ts: { Icon: IconBrandTypescript, color: "#3178C6" },
  py: { Icon: IconBrandPython, color: "#4B8BBE" },
  nb: { Icon: IconNotebook, color: "#F37626" },
  json: { Icon: IconBraces, color: "#CBCB41" },
  md: { Icon: IconMarkdown, color: "#519ABA" },
};
const GIT_COLOR = { M: "#E2C08D", U: "#73C991" };

// peran yang bergantian diketik di label
const ROLES = [
  "Software\nEngineer",
  "Mobile\nDeveloper",
  "AI\nDeveloper",
  "Machine\nLearning",
  "Deep\nLearning",
  "Computer\nVision",
  "System\nAnalyst",
  "UI/UX\nDesigner",
  "Critical\nThinker",
  "Fast\nLearner",
];

const GIT_PATH = "M30 0 C 110 40, 110 130, 60 180 S 40 250, 70 262";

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

/* ---------------- animasi dasar ---------------- */

// satu lapisan parallax: makin besar k, makin "dekat" ke layar
function useLayer(sx, sy, k) {
  const x = useTransform(sx, (v) => v * k);
  const y = useTransform(sy, (v) => v * k * 0.7);
  return { x, y };
}

// muncul dari kabur → tajam
const blurIn = (delay, y = 18) => ({
  initial: { opacity: 0, y, filter: "blur(10px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 1.1, ease: EASE, delay },
});

const pop = (delay) => ({
  initial: { opacity: 0, scale: 0.4 },
  animate: { opacity: 1, scale: 1 },
  transition: { type: "spring", stiffness: 320, damping: 20, delay },
});

/* ---------------- potongan kecil ---------------- */

function BlurLetters({ text, delay }) {
  return (
    <span className="block" aria-hidden="true">
      {text.split("").map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ opacity: 0, y: "40%", filter: "blur(12px)" }}
          animate={{ opacity: 1, y: "0%", filter: "blur(0px)" }}
          transition={{ duration: 1.2, ease: EASE, delay: delay + i * 0.045 }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

function Handle({ className = "" }) {
  return (
    <span
      className={`absolute h-[9px] w-[9px] border bg-white ${className}`}
      style={{ borderColor: ORANGE }}
    />
  );
}

function Caret() {
  return (
    <span className="ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[2px] animate-[caret_1s_steps(1)_infinite] bg-neutral-900" />
  );
}

/** Label peran yang diketik, ditahan, dihapus, lalu berganti ke peran berikutnya. */
function TypedLabel({ reduce, start }) {
  // berhenti mengetik saat hero tidak terlihat (tidak render ulang tiap 70 ms di belakang layar)
  const boxRef = useRef(null);
  const visible = useInView(boxRef, { margin: "100px 0px" });
  const [idx, setIdx] = useState(0);
  const [n, setN] = useState(0);
  const [dir, setDir] = useState(1);
  const full = ROLES[idx];

  // tanpa animasi: cukup ganti peran tiap 2,5 detik
  useEffect(() => {
    if (!reduce || !visible) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % ROLES.length), 2500);
    return () => clearInterval(id);
  }, [reduce, visible]);

  useEffect(() => {
    if (reduce || !start || !visible) return;
    let delay = dir > 0 ? 70 : 32;
    if (dir > 0 && n >= full.length) delay = 2200;
    if (dir < 0 && n <= 0) delay = 260;
    const t = setTimeout(() => {
      if (dir > 0 && n >= full.length) setDir(-1);
      else if (dir < 0 && n <= 0) {
        setIdx((i) => (i + 1) % ROLES.length);
        setDir(1);
      } else setN((v) => v + dir);
    }, delay);
    return () => clearTimeout(t);
  }, [n, dir, reduce, start, visible, full.length]);

  const shown = reduce ? full : full.slice(0, n);
  const [a, b = ""] = shown.split("\n");
  const caretOnFirst = shown.indexOf("\n") === -1;
  return (
    <div ref={boxRef} className="relative border border-dashed px-2 py-1" style={{ borderColor: ORANGE }}>
      <Handle className="-left-[5px] -top-[5px]" />
      <Handle className="-right-[5px] -top-[5px]" />
      <Handle className="-bottom-[5px] -left-[5px]" />
      <Handle className="-bottom-[5px] -right-[5px]" />
      <p
        className="min-h-[2.3em] min-w-[6.4em] text-[22px] font-bold leading-[1.05] tracking-tight"
        style={{ color: ORANGE, textShadow: "1.5px 1.5px 0 #fff" }}
        aria-live="polite"
      >
        {a}
        {caretOnFirst && <Caret />}
        <br />
        {b}
        {!caretOnFirst && <Caret />}
      </p>
    </div>
  );
}

function Swatches() {
  const t = useT();
  const [swap, setSwap] = useState(false);
  const spring = { type: "spring", stiffness: 260, damping: 20 };
  return (
    <button
      type="button"
      onClick={() => setSwap((v) => !v)}
      aria-label={t({ id: "Tukar warna", en: "Swap colors" })}
      className="relative block h-[74px] w-[74px] cursor-pointer"
    >
      <motion.span
        animate={{ x: swap ? 22 : 0, y: swap ? 22 : 0, zIndex: swap ? 1 : 2 }}
        transition={spring}
        className="absolute left-0 top-0 h-12 w-12 border-2 border-white shadow"
        style={{ background: ORANGE }}
      />
      <motion.span
        animate={{ x: swap ? -22 : 0, y: swap ? -22 : 0, zIndex: swap ? 2 : 1 }}
        transition={spring}
        className="absolute bottom-0 right-0 h-12 w-12 border-2 border-white bg-neutral-700 shadow"
      />
      <motion.span
        animate={{ rotate: swap ? 180 : 0 }}
        transition={spring}
        className="absolute -right-5 -top-1 text-neutral-700"
      >
        <IconArrowsExchange size={16} />
      </motion.span>
    </button>
  );
}

/** Panel Explorer ala VS Code — sorotan file aktif berpindah dengan mulus. */
function Explorer({ reduce }) {
  const [active, setActive] = useState(0);
  const boxRef = useRef(null);
  const visible = useInView(boxRef, { margin: "100px 0px" }); // berhenti saat tidak terlihat
  useEffect(() => {
    if (reduce || !visible) return;
    const id = setInterval(() => setActive((i) => (i + 1) % ACTIVE_CYCLE.length), 2600);
    return () => clearInterval(id);
  }, [reduce, visible]);
  return (
    <div ref={boxRef} className="w-[186px] overflow-hidden rounded-[4px] border border-black/40 bg-[#252526] text-[10.5px] text-[#CCCCCC] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.5)]">
      <div className="flex items-center justify-between px-3 pb-1 pt-1.5 text-[9px] font-medium tracking-[0.1em] text-[#BBBBBB]">
        EXPLORER
        <IconDots size={12} />
      </div>
      <div className="flex items-center gap-0.5 px-1 py-[3px] text-[9.5px] font-bold tracking-wide text-[#CCCCCC]">
        <IconChevronDown size={11} />
        ZOLLA-PORTFOLIO
      </div>
      <ul className="pb-1.5">
        {TREE.map((t, i) => {
          const isActive = ACTIVE_CYCLE[active] === t.name;
          const file = FILE_ICON[t.kind];
          return (
            <motion.li
              key={t.name}
              initial={{ opacity: 0, x: -8, filter: "blur(4px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.6, ease: EASE, delay: 1.9 + i * 0.045 }}
              className="relative flex h-[19px] items-center gap-1.5 pr-2"
              style={{ paddingLeft: 8 + t.d * 10 }}
            >
              {isActive && (
                <motion.span
                  layoutId="explorer-active"
                  className="absolute inset-0"
                  style={{ background: "rgba(238,77,27,0.18)", boxShadow: `inset 0 0 0 1px ${ORANGE}` }}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              {/* garis indentasi */}
              {Array.from({ length: t.d }).map((_, k) => (
                <span key={k} className="absolute inset-y-0 w-px bg-white/10" style={{ left: 13 + k * 10 }} />
              ))}
              {t.kind === "folder" ? (
                <>
                  <span className="relative w-[10px] text-[#C5C5C5]">
                    {t.open ? <IconChevronDown size={10} /> : <IconChevronRight size={10} />}
                  </span>
                  <span className="relative" style={{ color: "#DCB67A" }}>
                    {t.open ? <IconFolderOpen size={12} /> : <IconFolder size={12} />}
                  </span>
                </>
              ) : (
                <>
                  <span className="w-[10px]" />
                  <file.Icon size={12} className="relative" style={{ color: file.color }} />
                </>
              )}
              <span
                className="relative flex-1 truncate"
                style={{ color: t.git ? GIT_COLOR[t.git] : isActive ? "#fff" : undefined }}
              >
                {t.name}
              </span>
              {t.git && (
                <span className="relative text-[9px] font-semibold" style={{ color: GIT_COLOR[t.git] }}>
                  {t.git}
                </span>
              )}
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

/** Tombol magnetik dengan kilau yang menyapu saat hover. */
function MagneticCTA({ onClick }) {
  const ref = useRef(null);
  const x = useSpring(0, { stiffness: 200, damping: 14, mass: 0.4 });
  const y = useSpring(0, { stiffness: 200, damping: 14, mass: 0.4 });
  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      onMouseMove={(e) => {
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.3);
        y.set((e.clientY - r.top - r.height / 2) * 0.3);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={{ scale: 0.96 }}
      style={{ x, y, background: ORANGE }}
      className="group relative inline-flex cursor-pointer items-center gap-3 overflow-hidden px-5 py-3 text-[14px] font-bold text-white shadow-[0_10px_30px_-10px_rgba(238,77,27,0.8)]"
    >
      <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/35 blur-sm transition-transform duration-700 ease-out group-hover:translate-x-[420%]" />
      <IconPlayerPlay size={16} className="transition-transform duration-300 group-hover:scale-110" />
      Run Zolla.cv
      <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
    </motion.button>
  );
}

/** Tombol sekunder: garis tipis, terisi gelap dari bawah saat hover. */
function PortfolioCTA() {
  const t = useT();
  const locale = useLocale();
  return (
    <Link
      href={localHref("/projects", locale)}
      onClick={rememberScroll}
      className="group relative inline-flex items-center gap-3 overflow-hidden border border-neutral-900/80 px-5 py-3 text-[14px] font-bold text-neutral-900 transition-colors duration-500 hover:text-white"
    >
      <span
        aria-hidden
        className="absolute inset-0 origin-bottom scale-y-0 bg-neutral-900 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
      />
      <span className="relative">{t({ id: "Lihat Portfolio", en: "View Portfolio" })}</span>
      <span className="relative transition-transform duration-300 group-hover:rotate-45">↗</span>
    </Link>
  );
}

/* ---------------- Hero ---------------- */

export default function Hero({ onOpenCV, hold = false }) {
  const t = useT();
  const reduce = useSafeReducedMotion();
  const sectionRef = useRef(null);

  // ----- mouse: parallax berlapis, tilt 3D, dan sorotan cahaya -----
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useMotionValue(-999);
  const py = useMotionValue(-999);
  const sx = useSpring(mx, SOFT);
  const sy = useSpring(my, SOFT);
  useEffect(() => {
    if (reduce || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
      const r = sectionRef.current?.getBoundingClientRect();
      if (r) {
        px.set(e.clientX - r.left);
        py.set(e.clientY - r.top);
      }
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [reduce, mx, my, px, py]);
  const deep = useLayer(sx, sy, 16);
  const mid = useLayer(sx, sy, 9);
  const far = useLayer(sx, sy, -6);
  const tiltX = useTransform(sy, (v) => v * -4);
  const tiltY = useTransform(sx, (v) => v * 5);
  const spotX = useSpring(px, { stiffness: 120, damping: 25 });
  const spotY = useSpring(py, { stiffness: 120, damping: 25 });
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${spotX}px ${spotY}px, rgba(255,255,255,0.85), transparent 70%)`;
  const dotMask = useMotionTemplate`radial-gradient(360px circle at ${spotX}px ${spotY}px, #000, transparent 75%)`;

  // ----- scroll keluar: konten memudar & bergeser halus -----
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const leftY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const leftOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const canvasY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const canvasScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

  // ----- momen pembuka: kursor menarik kotak seleksi -----
  const drag = useMotionValue(0);
  const [selected, setSelected] = useState(false);
  useEffect(() => {
    if (reduce) {
      drag.set(1);
      setSelected(true);
      return;
    }
    const controls = animate(drag, 1, {
      duration: 1.35,
      ease: EASE_IN_OUT,
      delay: 0.55,
      onComplete: () => setSelected(true),
    });
    return () => controls.stop();
  }, [reduce, drag]);
  const dragPct = useTransform(drag, (v) => `${v * 100}%`);
  const revealClip = useTransform(drag, (v) => `inset(0 ${(1 - v) * 100}% ${(1 - v) * 100}% 0)`);
  const photoBlur = useTransform(drag, [0, 0.6, 1], ["blur(14px)", "blur(6px)", "blur(0px)"]);
  const photoScale = useTransform(drag, [0, 1], [1.08, 1]);

  const HANDLES = [
    "-left-[5px] -top-[5px]", "left-1/2 -top-[5px] -translate-x-1/2", "-right-[5px] -top-[5px]",
    "-left-[5px] top-1/2 -translate-y-1/2", "-right-[5px] top-1/2 -translate-y-1/2",
    "-bottom-[5px] -left-[5px]", "-bottom-[5px] left-1/2 -translate-x-1/2", "-bottom-[5px] -right-[5px]",
  ];

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="home"
        ref={sectionRef}
        className={`${grotesk.className} relative isolate flex min-h-[100svh] w-full items-center overflow-hidden bg-[#EEEEEE] pb-16 pt-24 text-neutral-800 lg:pb-10 lg:pt-20`}
      >
        <h1 className="sr-only">Zolla Perdana — Software Engineer</h1>

        {/* sorotan cahaya + grid titik yang muncul di sekitar kursor */}
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ background: spotlight }} />
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(rgba(0,0,0,0.14)_1px,transparent_1.4px)] [background-size:22px_22px]"
          style={{ maskImage: dotMask, WebkitMaskImage: dotMask }}
        />

        {/* Selama preloader tampil (hold), isi hero disembunyikan supaya intronya
            tidak terlihat berjalan di balik blur — baru diputar sekali setelah preloader selesai. */}
        <div className={`contents ${hold ? "[&>*]:invisible" : ""}`} aria-hidden={hold || undefined}>
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-6">
            {/* ================= KIRI ================= */}
            {/* mobile: "contents" supaya foto bisa disisipkan di tengah teks (lihat order-*) */}
            <motion.div style={{ y: leftY, opacity: leftOpacity }} className="contents lg:block">
              <div className="order-1 grid items-start gap-5 sm:grid-cols-[auto_1fr]">
                <div className="text-[clamp(3rem,6vw,4.6rem)] font-bold leading-[0.95] tracking-[-0.04em] text-neutral-800">
                  <BlurLetters text="Zolla" delay={0.2} />
                  <BlurLetters text="Perdana" delay={0.4} />
                </div>
                <motion.p {...blurIn(0.9)} className="text-[15px] leading-snug text-neutral-700 sm:pt-2">
                  &ldquo;
                  {t({
                    id: "Halo, saya Zolla — software engineer (web & mobile) serta AI developer yang mendalami machine learning, deep learning, dan computer vision. Terbiasa menjadi system analyst sekaligus UI/UX designer.",
                    en: "Hi, I'm Zolla — a software engineer (web & mobile) and AI developer focused on machine learning, deep learning, and computer vision. I'm also used to working as a system analyst and UI/UX designer.",
                  })}
                  &rdquo;
                </motion.p>
              </div>
              <motion.p {...blurIn(1.05)} className="order-3 mt-12 text-[14px] leading-snug lg:mt-5 text-neutral-600">
                {t({
                  id: "Pengalaman di kompetisi nasional, riset, dan menulis membuat saya terbiasa berpikir analitis dan menyampaikan ide dengan jelas — jadi produk yang saya bangun bukan cuma jalan, tapi juga tepat sasaran.",
                  en: "Competing nationally, doing research, and writing taught me to think analytically and communicate ideas clearly — so the products I build don't just work, they hit the mark.",
                })}
              </motion.p>

              <motion.h2 {...blurIn(1.2)} className="order-4 mt-9 text-[30px] font-bold tracking-tight text-neutral-800">
                Tech field
              </motion.h2>
              <div className="order-5 mt-4 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                {FIELDS.map(({ Icon, label }, i) => (
                  <motion.div
                    key={label}
                    {...blurIn(1.3 + i * 0.07, 12)}
                    className="group flex w-fit cursor-default items-center gap-3"
                  >
                    <motion.span
                      whileHover={{ rotate: -8, scale: 1.12 }}
                      transition={{ type: "spring", stiffness: 400, damping: 14 }}
                      className="grid h-9 w-9 shrink-0 place-items-center text-white shadow-[0_8px_20px_-8px_rgba(238,77,27,0.9)]"
                      style={{ background: ORANGE }}
                    >
                      <Icon size={20} />
                    </motion.span>
                    <span className="relative text-[14.5px] font-medium italic text-neutral-800">
                      {label}
                      <span
                        className="absolute -bottom-0.5 left-0 h-[1.5px] w-full origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100"
                        style={{ background: ORANGE }}
                      />
                    </span>
                  </motion.div>
                ))}
              </div>

              <motion.div {...blurIn(1.65)} className="order-6 mt-9 flex flex-wrap items-center gap-3">
                <MagneticCTA onClick={onOpenCV} />
                <PortfolioCTA />
              </motion.div>
            </motion.div>

            {/* ================= KANAN: kanvas ala IDE ================= */}
            <motion.div style={{ y: canvasY, scale: canvasScale }} className="order-2 mt-10 [perspective:1200px] lg:order-none lg:mt-0">
              <motion.div
                style={{ rotateX: tiltX, rotateY: tiltY }}
                className="relative mx-auto h-[440px] w-full max-w-[520px] sm:h-[min(640px,max(480px,calc(100svh-150px)))]"
              >
                {/* kotak seleksi + foto */}
                <div className="absolute inset-y-0 left-[12%] right-[2%]">
                  {/* foto terungkap mengikuti tarikan kursor */}
                  <motion.div className="absolute inset-0" style={{ clipPath: revealClip }}>
                    <motion.div className="absolute inset-0" style={{ filter: photoBlur, scale: photoScale }}>
                      <span className="absolute bottom-2 left-1/2 h-6 w-3/4 -translate-x-1/2 rounded-[50%] bg-black/15 blur-md" />
                      <Image
                        src="/img/hero/zolla-award.webp"
                        alt="Zolla Perdana"
                        fill
                        priority
                        sizes="(min-width: 1024px) 420px, 80vw"
                        className="object-contain object-bottom"
                      />
                    </motion.div>
                  </motion.div>

                  {/* marquee seleksi saat ditarik */}
                  {!selected && (
                    <motion.div
                      className="absolute left-0 top-0 border border-dashed"
                      style={{ width: dragPct, height: dragPct, borderColor: ORANGE, background: "rgba(238,77,27,0.07)" }}
                    />
                  )}
                  {/* kursor yang menarik */}
                  {!selected && (
                    <motion.div
                      className="absolute z-40"
                      style={{ left: dragPct, top: dragPct }}
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: 0.3 }}
                    >
                      <IconPointerFilled size={26} className="-translate-x-[3px] -translate-y-[2px] text-neutral-900 drop-shadow-[0_2px_3px_rgba(0,0,0,0.3)] [&_path]:stroke-white" />
                    </motion.div>
                  )}

                  {/* garis seleksi final + handle */}
                  {selected && (
                    <>
                      <motion.div
                        className="absolute inset-0 border-[1.5px]"
                        style={{ borderColor: ORANGE }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                      />
                      {HANDLES.map((c, i) => (
                        <motion.span key={c} {...pop(i * 0.035)} className={`absolute ${c}`}>
                          <Handle className="relative block" />
                        </motion.span>
                      ))}
                      <motion.div
                        {...blurIn(0.15, -6)}
                        className="absolute -top-[30px] right-1 flex gap-2 text-[13px] font-bold"
                        style={{ color: ORANGE }}
                      >
                        <span>—</span>
                        <span className="mt-[3px] block h-[11px] w-[11px] border-[1.5px]" style={{ borderColor: ORANGE }} />
                        <span>✕</span>
                      </motion.div>
                    </>
                  )}
                </div>

                {/* activity bar ala IDE */}
                <motion.div className="absolute left-[4%] top-[3%] z-20 hidden sm:block" style={far}>
                  <motion.div {...blurIn(1.7)}>
                    <div className="hero-float w-[56px] rounded-sm bg-[#2b2b2b] p-1.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.5)]" style={{ "--float-d": "7s" }}>
                      <div className="mb-1.5 flex justify-end gap-[2px]">
                        <span className="h-1 w-1 rounded-full bg-neutral-500" />
                        <span className="h-1 w-1 rounded-full bg-neutral-500" />
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 text-neutral-300">
                        {[IconFiles, IconSearch, IconGitBranch, IconBug, IconPuzzle, IconTerminal2, IconPlayerPlay, IconSettings].map(
                          (Icon, i) => (
                            <motion.span
                              key={i}
                              whileHover={{ scale: 1.2, color: "#fff" }}
                              className="grid h-[20px] place-items-center rounded-[2px]"
                              style={i === 0 ? { background: ORANGE, color: "#fff" } : undefined}
                            >
                              <Icon size={13} />
                            </motion.span>
                          ),
                        )}
                      </div>
                    </div>
                  </motion.div>
                </motion.div>

                {/* panel Explorer */}
                <motion.div className="absolute -right-2 top-[4%] z-20 hidden sm:block xl:-right-[17%]" style={deep}>
                  <motion.div {...blurIn(1.8)}>
                    <div className="hero-float" style={{ "--float-d": "8s", animationDelay: "-2s" }}>
                      <Explorer reduce={reduce} />
                    </div>
                  </motion.div>
                </motion.div>

                {/* label Software Engineer */}
                <motion.div className="absolute left-0 top-[74%] z-30 sm:top-[23%]" style={deep}>
                  <motion.div
                    initial={{ opacity: 0, rotate: 6, scale: 0.7, filter: "blur(8px)" }}
                    animate={{ opacity: 1, rotate: -8, scale: 1, filter: "blur(0px)" }}
                    transition={{ type: "spring", stiffness: 120, damping: 14, delay: 2 }}
                  >
                    <div className="hero-float" style={{ "--float-d": "6s", animationDelay: "-1s" }}>
                      <TypedLabel reduce={reduce} start={selected} />
                    </div>
                  </motion.div>
                </motion.div>

                {/* garis git + titik commit yang berjalan */}
                <motion.div className="absolute left-[-6%] top-[40%] z-10 hidden h-[30%] w-[26%] sm:block" style={far}>
                  <motion.span {...pop(2.1)} className="absolute -top-10 left-7 block">
                    <span className="hero-float block -rotate-12 text-neutral-800" style={{ "--float-d": "5s" }}>
                      <IconBrandGit size={40} stroke={1.6} />
                    </span>
                  </motion.span>
                  <svg viewBox="0 0 100 260" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" fill="none">
                    <motion.path
                      d={GIT_PATH}
                      stroke={ORANGE}
                      strokeWidth="1.4"
                      vectorEffect="non-scaling-stroke"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.8, ease: EASE, delay: 2.1 }}
                    />
                    {!reduce && (
                      <circle r="3.5" fill={ORANGE} opacity="0">
                        <animate attributeName="opacity" from="0" to="1" begin="3.4s" dur="0.4s" fill="freeze" />
                        <animateMotion dur="4.5s" begin="3.4s" repeatCount="indefinite" path={GIT_PATH} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.65 0 0.35 1" />
                      </circle>
                    )}
                  </svg>
                  {[
                    ["38%", "4%"],
                    ["90%", "34%"],
                    ["62%", "68%"],
                  ].map(([l, t], i) => (
                    <motion.span
                      key={i}
                      {...pop(2.5 + i * 0.18)}
                      className="absolute block h-[10px] w-[10px] -translate-x-1/2 -translate-y-1/2 border bg-white"
                      style={{ left: l, top: t, borderColor: ORANGE }}
                    />
                  ))}
                </motion.div>

                {/* scrollbar vertikal dengan thumb yang bergerak pelan */}
                <motion.div
                  {...blurIn(1.9)}
                  className="absolute left-[11%] top-[47%] z-10 hidden h-[56px] w-[9px] border bg-white sm:block"
                  style={{ borderColor: ORANGE }}
                >
                  <span className="hero-scroll-thumb absolute inset-x-[2px] top-[3px] h-5" style={{ background: ORANGE }} />
                </motion.div>

                {/* swatch warna */}
                <motion.div className="absolute left-[2%] top-[68%] z-20 hidden sm:block" style={mid}>
                  <motion.div {...pop(2.3)}>
                    <div className="hero-float" style={{ "--float-d": "6.5s", animationDelay: "-3s" }}>
                      <Swatches />
                    </div>
                  </motion.div>
                </motion.div>

                {/* titik oranye yang berdenyut bergantian */}
                <motion.div {...blurIn(2)} className="absolute right-[1%] top-[55%] z-20 hidden flex-col gap-1.5 sm:flex">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="hero-dot h-2 w-2 rounded-full" style={{ background: ORANGE, animationDelay: `${i * 0.25}s` }} />
                  ))}
                </motion.div>

                {/* kursor yang berkeliling & sesekali mengklik */}
                {selected && (
                  <motion.div className="absolute right-[-3%] top-[59%] z-30 hidden sm:block" {...pop(0.6)}>
                    <span className="hero-cursor relative block">
                      <IconPointerFilled size={30} className="relative -scale-x-100 text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.25)] [&_path]:stroke-neutral-900" />
                    </span>
                  </motion.div>
                )}

                {/* grid ikon oranye */}
                <motion.div className="absolute -right-3 top-[64%] z-20 hidden grid-cols-2 gap-1.5 sm:grid" style={mid}>
                  {[IconDatabase, IconCloud, IconApi, IconDeviceMobile, IconBrandGit, IconCode].map((Icon, i) => (
                    <motion.span
                      key={i}
                      {...pop(2.3 + i * 0.06)}
                      whileHover={{ scale: 1.15, rotate: i % 2 ? 6 : -6 }}
                      className="grid h-9 w-9 place-items-center border-2 border-white text-white shadow-[0_8px_18px_-8px_rgba(238,77,27,0.9)]"
                      style={{ background: ORANGE }}
                    >
                      <Icon size={17} />
                    </motion.span>
                  ))}
                </motion.div>

                {/* scrollbar horizontal */}
                <motion.div
                  {...blurIn(2.1)}
                  className="absolute -bottom-6 left-[30%] right-[4%] flex h-[9px] items-center border bg-white"
                  style={{ borderColor: ORANGE }}
                >
                  <span className="hero-hscroll-thumb ml-[8%] h-[5px] w-[18%] border bg-white" style={{ borderColor: ORANGE }} />
                  <span className="ml-auto mr-1 h-0 w-0 border-y-[3px] border-l-[5px] border-y-transparent" style={{ borderLeftColor: ORANGE }} />
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* indikator scroll */}
        <motion.div
          className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 lg:block"
          style={{ opacity: hintOpacity }}
        >
          <motion.button
            type="button"
            aria-label={t({ id: "Scroll ke bawah", en: "Scroll down" })}
            onClick={() => window.scrollTo({ top: sectionRef.current?.offsetHeight ?? window.innerHeight, behavior: "smooth" })}
            className="flex cursor-pointer flex-col items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500"
            {...blurIn(2.6, 8)}
          >
            <span className="relative h-8 w-5 rounded-full border-[1.5px] border-neutral-400">
              <span className="hero-wheel absolute left-1/2 top-1.5 h-1.5 w-1 -translate-x-1/2 rounded-full" style={{ background: ORANGE }} />
            </span>
            scroll
          </motion.button>
        </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
