"use client";
import { useT } from "@/lib/i18n";

import { useRef, useState } from "react";
import { Bebas_Neue, Space_Grotesk } from "next/font/google";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionTemplate,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { IconChevronDown } from "@tabler/icons-react";

const display = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });

const ORANGE = "#EE4D1B";
const EASE = [0.16, 1, 0.3, 1];
const PANEL_SPRING = { type: "spring", stiffness: 140, damping: 22, mass: 0.9 };

const SERVICES = [
  {
    title: "UI/UX Design",
    desc: {
      id: "Riset pengguna, wireframe, sampai prototipe interaktif — antarmuka yang enak dipakai, bukan cuma enak dilihat.",
      en: "User research, wireframes, and interactive prototypes — interfaces that feel good to use, not just to look at.",
    },
    tools: ["Figma", "User Flow", "Wireframe", "Prototyping"],
  },
  {
    title: "Website Design",
    desc: {
      id: "Landing page, company profile, dan web portofolio yang cepat, responsif, dan punya karakter.",
      en: "Landing pages, company profiles, and portfolio sites that are fast, responsive, and full of character.",
    },
    tools: ["Figma", "Next.js", "Tailwind", "Framer Motion"],
  },
  {
    title: "Fullstack Developer",
    desc: {
      id: "Membangun aplikasi web & mobile end-to-end: frontend, backend, database, hingga deploy.",
      en: "Building web & mobile apps end to end: frontend, backend, database, all the way to deployment.",
    },
    tools: ["React", "Laravel", "Flutter", "PostgreSQL"],
  },
  {
    title: "Writing",
    desc: {
      id: "Esai, artikel, dan karya tulis ilmiah sebagai sarana ekspresi dan kontribusi intelektual.",
      en: "Essays, articles, and scientific papers as a way to express ideas and contribute intellectually.",
    },
    tools: { id: ["Esai", "Artikel", "Riset", "Paper"], en: ["Essays", "Articles", "Research", "Papers"] },
  },
];

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

const num = (i) => String(i + 1).padStart(2, "0");

/* Judul besar: tiap kata naik dari balik garis dengan blur */
function RevealTitle({ text }) {
  return (
    <h2
      className={`${display.className} flex flex-wrap gap-x-[0.22em] text-[clamp(2.8rem,7vw,5.5rem)] leading-[0.9] tracking-[0.005em] text-white`}
    >
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-1">
          <motion.span
            className="inline-block"
            initial={{ y: "105%", filter: "blur(8px)" }}
            whileInView={{ y: "0%", filter: "blur(0px)" }}
            viewport={{ once: true, margin: "0px 0px -35% 0px" }}
            transition={{ duration: 1, ease: EASE, delay: 0.15 + i * 0.08 }}
          >
            {w}
          </motion.span>
        </span>
      ))}
    </h2>
  );
}

function Chips({ tools, delay = 0 }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {tools.map((t, i) => (
        <motion.li
          key={t}
          initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, transition: { duration: 0.15 } }}
          transition={{ duration: 0.5, ease: EASE, delay: delay + i * 0.05 }}
          className="whitespace-nowrap rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[12px] font-medium text-white/80"
        >
          {t}
        </motion.li>
      ))}
    </ul>
  );
}

/* Desktop: panel accordion — yang di-hover melebar, sisanya menyempit */
function Panel({ s, i, active, onActivate }) {
  return (
    <div
      onMouseEnter={onActivate}
      onFocus={onActivate}
      tabIndex={0}
      className={`group relative flex w-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border p-7 outline-none transition-colors duration-500 focus-visible:ring-2 focus-visible:ring-[#EE4D1B]/60 ${
        active ? "border-white/15 bg-[#16213A]" : "border-white/[0.07] bg-[#0F1729] hover:bg-[#121B30]"
      }`}
    >
      {/* garis atas tumbuh */}
      <motion.span
        className="absolute left-0 top-0 h-[3px] w-full origin-left"
        style={{ background: ORANGE }}
        initial={false}
        animate={{ scaleX: active ? 0.62 : 0 }}
        transition={{ duration: 0.8, ease: EASE }}
      />
      {/* cahaya lembut di pojok panel aktif */}
      <motion.span
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full blur-3xl"
        style={{ background: ORANGE }}
        initial={false}
        animate={{ opacity: active ? 0.16 : 0, scale: active ? 1 : 0.6 }}
        transition={{ duration: 0.9, ease: EASE }}
      />

      <motion.span
        className={`${display.className} relative block text-[clamp(4rem,6.5vw,6.5rem)] leading-[0.85]`}
        initial={false}
        animate={{ color: active ? ORANGE : "#25314D" }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        {num(i)}
      </motion.span>

      <div className="relative mt-auto">
        <h3
          className={`${display.className} text-[clamp(1.9rem,2.6vw,2.9rem)] leading-[0.92] text-white`}
        >
          {s.title}
        </h3>

        <AnimatePresence initial={false}>
          {active && (
            <motion.div
              key="detail"
              className="w-[min(30rem,40vw)]"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.55, ease: EASE }}
            >
              <motion.p
                className="mt-4 text-[15px] leading-relaxed text-white/60"
                initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.12 }}
              >
                {s.desc}
              </motion.p>
              <div className="mt-5">
                <Chips tools={s.tools} delay={0.22} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* HP: daftar yang bisa diketuk */
function MobileItem({ s, i, open, onToggle }) {
  return (
    <div
      className={`overflow-hidden rounded-2xl border transition-colors duration-500 ${
        open ? "border-white/15 bg-[#16213A]" : "border-white/[0.07] bg-[#0F1729]"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="relative flex w-full cursor-pointer items-center gap-4 px-5 py-5 text-left"
      >
        <motion.span
          className="absolute left-0 top-0 h-[3px] w-full origin-left"
          style={{ background: ORANGE }}
          initial={false}
          animate={{ scaleX: open ? 0.62 : 0 }}
          transition={{ duration: 0.7, ease: EASE }}
        />
        <motion.span
          className={`${display.className} text-5xl leading-none`}
          initial={false}
          animate={{ color: open ? ORANGE : "#2E3B5C" }}
        >
          {num(i)}
        </motion.span>
        <span className={`${display.className} flex-1 text-[1.75rem] leading-none text-white`}>{s.title}</span>
        <motion.span initial={false} animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.5, ease: EASE }}>
          <IconChevronDown size={20} className="text-white/50" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="px-5 pb-6">
              <p className="text-[15px] leading-relaxed text-white/60">{s.desc}</p>
              <div className="mt-4">
                <Chips tools={s.tools} delay={0.1} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Services() {
  const t = useT();
  const items = SERVICES.map((s) => ({ ...s, desc: t(s.desc), tools: t(s.tools) }));
  const [active, setActive] = useState(1);
  const [open, setOpen] = useState(0);

  // Terang → gelap: section gelap naik seperti "lembaran" — sudut atas membulat & sedikit
  // menyempit, lalu melebar penuh dan sudutnya rata saat mendekati atas layar.
  // (Marquee di atasnya sekaligus mengecil + meredup, lihat ClientsMarquee.)
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "start start"] });
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.6 });
  const sheetInset = useTransform(p, [0, 0.85], [6, 0]); // % kiri-kanan
  const sheetRadius = useTransform(p, [0, 0.85], [96, 0]); // px sudut atas
  const sheetClip = useMotionTemplate`inset(0% ${sheetInset}% 0% ${sheetInset}% round ${sheetRadius}px ${sheetRadius}px 0px 0px)`;
  const glow = useTransform(p, [0.5, 1], [0, 1]);
  const glowSoft = useTransform(glow, (g) => g * 0.16);
  const contentY = useTransform(p, [0, 1], [120, 0]);
  const contentO = useTransform(p, [0.25, 0.7], [0, 1]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="service"
        aria-labelledby="service-title"
        ref={sectionRef}
        className={`${grotesk.className} relative overflow-x-clip bg-[#EEEEEE] py-24 sm:py-28`}
      >
        {/* lembaran gelap yang naik menutupi marquee */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[#0A0F1C] will-change-[clip-path]"
          style={{ clipPath: sheetClip, WebkitClipPath: sheetClip }}
        >
          {/* butiran halus: bikin gradasi terasa "film", bukan digital */}
          <div className="absolute inset-0 opacity-[0.07] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />
          {/* grid tipis */}
          <div
            className="absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_at_top,#000_20%,transparent_70%)]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.05) 1px,transparent 1px)",
              backgroundSize: "56px 56px",
            }}
          />
          {/* cahaya oranye samar di tepi atas */}
          <motion.div
            className="absolute left-1/2 top-0 h-[420px] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px]"
            style={{ background: ORANGE, opacity: glowSoft }}
          />
          <motion.div
            className="absolute inset-x-0 top-0 h-px origin-center"
            style={{ background: `linear-gradient(90deg,transparent,${ORANGE}99,transparent)`, scaleX: glow, opacity: glow }}
          />
        </motion.div>

        <motion.div className="relative mx-auto max-w-screen-xl px-5 sm:px-8 lg:px-16" style={{ y: contentY, opacity: contentO }}>
          {/* Header */}
          <div className="mb-12 sm:mb-16" id="service-title">
            <motion.p
              className="mb-3 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.3em]"
              style={{ color: ORANGE }}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "0px 0px -35% 0px" }}
              transition={{ duration: 0.8, ease: EASE }}
            >
              <motion.span
                className="h-px w-6 origin-left"
                style={{ background: ORANGE }}
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: EASE }}
              />
              {t({ id: "Layanan", en: "Services" })}
            </motion.p>
            <RevealTitle key={t({ id: "id", en: "en" })} text={t({ id: "Apa yang saya kerjakan", en: "What I do" })} />
          </div>

          {/* Desktop: 4 panel tinggi masuk dari bawah berurutan */}
          <ul className="hidden h-[480px] gap-4 lg:flex">
            {items.map((s, i) => (
              <motion.li
                key={s.title}
                className="flex min-w-0"
                initial={{ opacity: 0, y: 90, filter: "blur(10px)" }}
                whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.2 + i * 0.1, flexGrow: PANEL_SPRING }}
                animate={{ flexGrow: active === i ? 3.4 : 1 }}
                style={{ flexBasis: 0 }}
              >
                <Panel s={s} i={i} active={active === i} onActivate={() => setActive(i)} />
              </motion.li>
            ))}
          </ul>

          {/* HP / tablet */}
          <ul className="flex flex-col gap-3 lg:hidden">
            {items.map((s, i) => (
              <motion.li
                key={s.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.8, ease: EASE, delay: i * 0.08 }}
              >
                <MobileItem s={s} i={i} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </section>
    </MotionConfig>
  );
}
