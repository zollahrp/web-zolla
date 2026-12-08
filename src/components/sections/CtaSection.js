"use client";
import SkeletonImage from "@/components/ui/SkeletonImage";
import { useT } from "@/lib/i18n";

import Image from "next/image";
import { useRef } from "react";
import { Space_Grotesk } from "next/font/google";
import { MotionConfig, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { SiFigma, SiFlutter, SiNextdotjs, SiPython, SiReact, SiTensorflow } from "react-icons/si";
import {
  IconBrain,
  IconBulb,
  IconCoffee,
  IconDeviceMobile,
  IconDiamond,
  IconFish,
  IconLayout,
  IconWorld,
} from "@tabler/icons-react";
import { LOGO_PATHS } from "./Preloader";
import { toWaNumber, useSiteSettings } from "@/lib/siteSettings";
import { useClients } from "@/lib/clients";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";

const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });

const ORANGE = "#EE4D1B";
const EASE = [0.16, 1, 0.3, 1];

const TRUST = [
  { Icon: IconBulb, color: "#F59E0B" },
  { Icon: IconDiamond, color: "#0EA5E9" },
  { Icon: IconCoffee, color: "#92400E" },
  { Icon: IconFish, color: "#0284C7" },
  { Icon: IconBrain, color: "#7C3AED" },
];

const SOCIALS = [
  { label: "Instagram", handle: "@zollahrp", href: "https://www.instagram.com/zollahrp", Icon: FaInstagram, color: "#E1306C" },
  { label: "LinkedIn", handle: "zollahrp", href: "https://www.linkedin.com/in/zollahrp/", Icon: FaLinkedin, color: "#0A66C2" },
  { label: "GitHub", handle: "zollahrp", href: "https://github.com/zollahrp", Icon: FaGithub, color: "#181717" },
];

const TECH = [
  { Icon: SiReact, color: "#149ECA", left: "33%", bottom: "13%", rot: -10, depth: 26 },
  { Icon: SiNextdotjs, color: "#111827", left: "41%", bottom: "5%", rot: 8, depth: 34 },
  { Icon: SiFlutter, color: "#02569B", left: "49%", bottom: "11%", rot: -6, depth: 22 },
  { Icon: SiPython, color: "#3776AB", left: "57%", bottom: "4%", rot: 10, depth: 30 },
  { Icon: SiTensorflow, color: "#FF6F00", left: "64%", bottom: "12%", rot: -8, depth: 24 },
  { Icon: SiFigma, color: "#F24E1E", left: "26%", bottom: "4%", rot: 12, depth: 28 },
];

/* Elemen melayang: masuk dengan pop + blur, mengikuti mouse sesuai kedalaman, dan "bernapas" pelan */
function Float({ mx, my, depth = 20, delay = 0, rot = 0, floatD = "6s", className = "", style, children }) {
  const x = useTransform(mx, (v) => v * depth);
  const y = useTransform(my, (v) => v * depth);
  return (
    <motion.div className={`absolute ${className}`} style={{ x, y, ...style }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.6, rotate: rot * 2, filter: "blur(12px)" }}
        whileInView={{ opacity: 1, scale: 1, rotate: rot, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ type: "spring", stiffness: 120, damping: 16, delay }}
      >
        <div className="hero-float" style={{ "--float-d": floatD }}>
          {children}
        </div>
      </motion.div>
    </motion.div>
  );
}

function MiniCard({ label, Icon, tint }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-[128px] rounded-xl border border-black/[0.06] bg-white p-3 shadow-[0_12px_30px_-14px_rgba(15,23,42,0.3)]">
        <p className="text-[11px] font-semibold text-neutral-800">{label}</p>
        <div className="mt-2 h-1.5 w-full rounded-full bg-neutral-200" />
        <div className="mt-1.5 h-1.5 w-2/3 rounded-full bg-neutral-100" />
      </div>
      <div
        className="grid h-12 w-12 place-items-center rounded-xl text-white shadow-[0_12px_30px_-12px_rgba(15,23,42,0.45)]"
        style={{ background: tint }}
      >
        <Icon size={22} stroke={1.8} />
      </div>
    </div>
  );
}

const CODE = [
  [["#C026D3", "const"], ["#0F172A", " app"], ["#64748B", " = "], ["#2563EB", "build"], ["#64748B", "({"]],
  [["#0F172A", "  web"], ["#64748B", ": "], ["#16A34A", "'next.js'"], ["#64748B", ","]],
  [["#0F172A", "  mobile"], ["#64748B", ": "], ["#16A34A", "'flutter'"], ["#64748B", ","]],
  [["#0F172A", "  ai"], ["#64748B", ": "], ["#16A34A", "'tensorflow'"], ["#64748B", ","]],
  [["#64748B", "});"]],
  [["#C026D3", "await"], ["#2563EB", " ship"], ["#64748B", "(app);"], ["#EE4D1B", " // 🚀"]],
];

function CodeWindow() {
  return (
    <div className="w-[330px] overflow-hidden rounded-2xl border border-black/[0.06] bg-white shadow-[0_30px_60px_-24px_rgba(15,23,42,0.4)]">
      <div className="flex items-center gap-1.5 border-b border-black/[0.06] px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
        <span className="ml-3 text-[10px] font-medium text-neutral-400">project.ts</span>
        <span className="ml-auto rounded-md px-2 py-0.5 text-[9px] font-semibold text-white" style={{ background: ORANGE }}>
          ▶ Run
        </span>
      </div>
      <div className="space-y-1.5 px-4 py-4 font-mono text-[11.5px]">
        {CODE.map((line, i) => (
          <p key={i} className="flex gap-3 whitespace-pre">
            <span className="w-3 text-right text-neutral-300">{i + 1}</span>
            <span>
              {line.map(([c, t], k) => (
                <span key={k} style={{ color: c }}>
                  {t}
                </span>
              ))}
            </span>
          </p>
        ))}
      </div>
    </div>
  );
}

function ModelCard() {
  const bars = [38, 52, 47, 66, 61, 78, 74, 90];
  return (
    <div className="w-[300px] rounded-2xl border border-black/[0.06] bg-white p-4 shadow-[0_30px_60px_-24px_rgba(15,23,42,0.4)]">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold text-neutral-800">Model training</p>
        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-semibold text-emerald-600">● live</span>
      </div>
      <div className="mt-4 flex h-24 items-end gap-2">
        {bars.map((h, i) => (
          <motion.span
            key={i}
            className="flex-1 rounded-t-md"
            style={{ background: i === bars.length - 1 ? ORANGE : "#E2E8F0" }}
            initial={{ height: 0 }}
            whileInView={{ height: `${h}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: EASE, delay: 0.6 + i * 0.06 }}
          />
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-center">
        <div className="rounded-lg bg-neutral-50 py-2">
          <p className="text-[15px] font-bold text-neutral-900">96.4%</p>
          <p className="text-[9px] text-neutral-400">Accuracy</p>
        </div>
        <div className="rounded-lg bg-neutral-50 py-2">
          <p className="text-[15px] font-bold text-neutral-900">0.08</p>
          <p className="text-[9px] text-neutral-400">Loss</p>
        </div>
      </div>
    </div>
  );
}

// garis titik-titik dari logo ke kartu-kartu di pojok (koordinat viewBox 1200×800)
const PATHS = [
  "M600 175 C 470 175, 300 160, 175 115",
  "M600 175 C 450 200, 260 260, 150 310",
  "M600 175 C 730 175, 900 160, 1025 115",
  "M600 175 C 750 200, 940 260, 1050 310",
];

export default function CtaSection() {
  const settings = useSiteSettings(); // diatur di dashboard (/zaga/settings)
  const clients = useClients(); // diatur di dashboard (/zaga/clients)
  // jumlah klien = banyaknya klien di dashboard; kalau tabel belum ada → angka di Pengaturan
  const clientsCount = clients && clients.length ? clients.length : settings.clients_count;
  const t = useT();
  const waText = t({ id: "Halo Zolla, saya ingin diskusi soal proyek.", en: "Hi Zolla, I'd like to discuss a project." });
  const waHref = `https://wa.me/${toWaNumber(settings.whatsapp)}?text=${encodeURIComponent(waText)}`;
  const ref = useRef(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 60, damping: 18 });
  const my = useSpring(rawY, { stiffness: 60, damping: 18 });

  const onMove = (e) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    rawX.set((e.clientX - r.left) / r.width - 0.5);
    rawY.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="contact"
        aria-labelledby="cta-title"
        className={`${grotesk.className} relative z-10 bg-white`}
      >
        <div
          ref={ref}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          className="relative flex min-h-[760px] w-full flex-col items-center justify-center overflow-hidden border-y border-black/[0.06] bg-[#F5F6FA] px-5 pb-56 pt-40 text-center sm:min-h-[820px] sm:pb-48"
        >
          {/* grid titik */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_center,#000_35%,transparent_80%)]"
            style={{ backgroundImage: "radial-gradient(rgba(15,23,42,0.16) 1px, transparent 1px)", backgroundSize: "18px 18px" }}
          />
          {/* cahaya oranye samar di belakang tombol */}
          <div aria-hidden className="pointer-events-none absolute left-1/2 top-[62%] h-56 w-[36rem] max-w-[90%] -translate-x-1/2 rounded-full opacity-25 blur-[90px]" style={{ background: ORANGE }} />

          {/* garis titik yang "mengalir" dari logo */}
          <svg aria-hidden viewBox="0 0 1200 800" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden h-full w-full md:block">
            {PATHS.map((d, i) => (
              <motion.path
                key={d}
                d={d}
                fill="none"
                stroke="rgba(15,23,42,0.28)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="0.1 9"
                vectorEffect="non-scaling-stroke"
                className="cta-flow"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.6, ease: EASE, delay: 0.3 + i * 0.1 }}
              />
            ))}
          </svg>

          {/* kartu-kartu melayang */}
          <Float mx={mx} my={my} depth={-18} delay={0.35} rot={-2} floatD="7s" className="left-[5%] top-[10%] hidden md:block">
            <MiniCard label="Website" Icon={IconWorld} tint="#0EA5E9" />
          </Float>
          <Float mx={mx} my={my} depth={-24} delay={0.45} rot={2} floatD="6.4s" className="left-[3%] top-[34%] hidden md:block">
            <MiniCard label="Mobile App" Icon={IconDeviceMobile} tint="#7C3AED" />
          </Float>
          <Float mx={mx} my={my} depth={-18} delay={0.4} rot={2} floatD="6.8s" className="right-[5%] top-[10%] hidden md:block">
            <MiniCard label="AI & Machine Learning" Icon={IconBrain} tint={ORANGE} />
          </Float>
          <Float mx={mx} my={my} depth={-24} delay={0.5} rot={-2} floatD="7.4s" className="right-[3%] top-[34%] hidden md:block">
            <MiniCard label="UI/UX Design" Icon={IconLayout} tint="#DB2777" />
          </Float>

          <Float mx={mx} my={my} depth={30} delay={0.55} rot={9} floatD="8s" className="-left-6 bottom-[8%] hidden lg:block">
            <CodeWindow />
          </Float>
          <Float mx={mx} my={my} depth={30} delay={0.6} rot={-9} floatD="7.6s" className="-right-4 bottom-[10%] hidden lg:block">
            <ModelCard />
          </Float>

          {TECH.map(({ Icon, color, left, bottom, rot, depth }, i) => (
            <Float key={i} mx={mx} my={my} depth={depth} delay={0.7 + i * 0.06} rot={rot} floatD={`${5 + i * 0.6}s`} style={{ left, bottom }}>
              <div className="grid h-12 w-12 place-items-center rounded-2xl border border-black/[0.06] bg-white shadow-[0_14px_30px_-12px_rgba(15,23,42,0.35)] transition-transform duration-300 hover:scale-110 sm:h-14 sm:w-14">
                <Icon size={24} style={{ color }} />
              </div>
            </Float>
          ))}

          {/* konten tengah */}
          <div className="relative z-10 flex flex-col items-center">
            <motion.div
              className="mb-9 grid h-20 w-20 place-items-center rounded-[22px] border border-black/[0.06] bg-white shadow-[0_20px_40px_-16px_rgba(15,23,42,0.35)]"
              initial={{ opacity: 0, scale: 0.4, rotate: -20 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 160, damping: 14 }}
            >
              <svg viewBox="230 350 1290 1180" className="h-11 w-11" aria-hidden>
                {LOGO_PATHS.map((d) => (
                  <path key={d} d={d} fill="#0F172A" />
                ))}
              </svg>
            </motion.div>

            <motion.h2
              id="cta-title"
              className="max-w-4xl text-[clamp(2.2rem,5.4vw,4.6rem)] font-bold leading-[1.02] tracking-[-0.035em] text-neutral-900"
              initial="hide"
              whileInView="show"
              viewport={{ once: true }}
            >
              {t({
                id: [
                  ["Punya", "ide", "yang", "ingin"],
                  ["diwujudkan", "jadi", "produk?"],
                ],
                en: [
                  ["Got", "an", "idea", "you", "want"],
                  ["to", "turn", "into", "a", "product?"],
                ],
              }).map((line, li) => (
                <span key={li} className="block" style={{ color: li ? ORANGE : undefined }}>
                  {line.map((w, i) => (
                    <span key={i} className="mr-[0.22em] inline-block overflow-hidden pb-[0.08em] align-bottom last:mr-0">
                      <motion.span
                        className="inline-block"
                        variants={{
                          hide: { y: "105%", filter: "blur(8px)" },
                          show: { y: "0%", filter: "blur(0px)", transition: { duration: 1, ease: EASE, delay: 0.15 + li * 0.25 + i * 0.06 } },
                        }}
                      >
                        {w}
                      </motion.span>
                    </span>
                  ))}
                </span>
              ))}
            </motion.h2>

            <motion.p
              className="mt-6 max-w-2xl text-[15px] leading-relaxed text-neutral-600 sm:text-[17px]"
              initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.6 }}
            >
              {t({
                id: "Website, aplikasi mobile, sampai solusi AI — dari riset, desain, hingga rilis.",
                en: "Websites, mobile apps, and AI solutions — from research and design to launch.",
              })}
              <br className="hidden sm:block" /> {t({ id: "Satu partner, end-to-end.", en: "One partner, end to end." })}
            </motion.p>

            <motion.div
              className="mt-8 flex items-center gap-3"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.75 }}
            >
              <div className="flex -space-x-2.5">
                {/* logo klien dari dashboard (maks. 4); kalau belum ada logo → ikon bawaan */}
                {(clients || []).filter((c) => c.logo).length >= 2
                  ? clients
                      .filter((c) => c.logo)
                      .slice(0, 4)
                      .map((c) => (
                        <span key={c.id} title={c.name} className="relative h-8 w-8 overflow-hidden rounded-full bg-white ring-2 ring-[#F5F6FA]">
                          <SkeletonImage src={c.logo} alt={c.name} fill sizes="32px" className="object-contain p-1" />
                        </span>
                      ))
                  : TRUST.map(({ Icon, color }, i) => (
                      <span key={i} className="grid h-8 w-8 place-items-center rounded-full text-white ring-2 ring-[#F5F6FA]" style={{ background: color }}>
                        <Icon size={15} stroke={1.9} />
                      </span>
                    ))}
              </div>
              <span className="text-[14px] font-medium text-neutral-700">{clients === undefined ? <span className="skeleton inline-block h-3.5 w-5 translate-y-0.5 rounded" /> : clientsCount}+ {t({ id: "tempat kerja & kolaborasi", en: "workplaces & collaborations" })}</span>
            </motion.div>

            <motion.a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative mt-8 inline-flex cursor-pointer items-center gap-2 overflow-hidden rounded-2xl px-9 py-4 text-[16px] font-semibold text-white shadow-[0_20px_40px_-12px_rgba(238,77,27,0.65)] sm:text-[17px]"
              style={{ background: ORANGE }}
              initial={{ opacity: 0, y: 16, scale: 0.92 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
            >
              <span aria-hidden className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/30 blur-sm transition-transform duration-700 group-hover:translate-x-[480%]" />
              <span className="relative">{t({ id: "Mulai Diskusi Gratis", en: "Start a Free Consultation" })}</span>
              <span className="relative transition-transform duration-300 group-hover:rotate-45">↗</span>
            </motion.a>
            <motion.p
              className="mt-4 text-[13px] font-semibold text-neutral-700"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 1 }}
            >
              {t({ id: "Konsultasi gratis · Respon cepat", en: "Free consultation · Quick response" })}
            </motion.p>

            {/* media sosial */}
            <motion.ul
              className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
              initial="hide"
              whileInView="show"
              viewport={{ once: true }}
              variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 1.05 } } }}
            >
              {SOCIALS.map(({ label, handle, href, Icon, color }) => (
                <motion.li
                  key={label}
                  variants={{
                    hide: { opacity: 0, y: 14, filter: "blur(6px)" },
                    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE } },
                  }}
                >
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="group flex items-center gap-2.5 rounded-full border border-neutral-900/10 bg-white py-1.5 pl-1.5 pr-4 text-[13px] font-semibold text-neutral-700 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent hover:shadow-[0_12px_24px_-10px_rgba(238,77,27,0.5)]"
                    style={{ "--brand": color }}
                  >
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-neutral-100 text-neutral-600 transition-all duration-300 group-hover:-rotate-12 group-hover:bg-[var(--brand)] group-hover:text-white">
                      <Icon size={14} />
                    </span>
                    <span className="transition-colors duration-300 group-hover:text-neutral-900">{handle}</span>
                    <span className="text-neutral-400 transition-all duration-300 group-hover:rotate-45 group-hover:text-[#EE4D1B]">↗</span>
                  </a>
                </motion.li>
              ))}
            </motion.ul>
          </div>

          {/* foto kecil di pojok kiri atas, seperti avatar */}
          <Float mx={mx} my={my} depth={-12} delay={0.5} rot={-4} floatD="6s" className="left-[15%] top-[21%] hidden xl:block">
            <div className="relative h-14 w-14 overflow-hidden rounded-xl border-2 border-white bg-neutral-200 shadow-lg">
              <Image src="/img/hero/zolla-award.webp" alt="" fill sizes="56px" className="object-cover object-top" />
            </div>
          </Float>
        </div>
      </section>
    </MotionConfig>
  );
}
