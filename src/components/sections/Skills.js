"use client";

import { useRef } from "react";
import { Bebas_Neue, Space_Grotesk } from "next/font/google";
import {
  MotionConfig,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { FaJava } from "react-icons/fa";
import {
  SiHtml5,
  SiCss3,
  SiJavascript,
  SiPhp,
  SiReact,
  SiNextdotjs,
  SiUnity,
  SiLaravel,
  SiTailwindcss,
  SiFigma,
  SiCanva,
  SiAdobeaftereffects,
  SiAdobepremierepro,
  SiAdobephotoshop,
  SiPython,
  SiFlutter,
  SiTensorflow,
  SiPytorch,
  SiOpencv,
} from "react-icons/si";
import { TbReportSearch, TbBulb, TbPresentation, TbLayoutBoard } from "react-icons/tb";
import { MdOutlineMenuBook } from "react-icons/md";

const display = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });

const ORANGE = "#EE4D1B";
const EASE = [0.16, 1, 0.3, 1];
const COPIES = 3;

// warna = warna asli ikon, muncul saat pil di-hover
const ROWS = [
  [
    { name: "HTML", Icon: SiHtml5, color: "#E34F26" },
    { name: "CSS", Icon: SiCss3, color: "#1572B6" },
    { name: "JavaScript", Icon: SiJavascript, color: "#F7DF1E" },
    { name: "PHP", Icon: SiPhp, color: "#777BB4" },
    { name: "Java", Icon: FaJava, color: "#F89820" },
    { name: "Python", Icon: SiPython, color: "#FFD43B" },
    { name: "React JS", Icon: SiReact, color: "#61DAFB" },
    { name: "Next JS", Icon: SiNextdotjs, color: "#FFFFFF" },
    { name: "Laravel", Icon: SiLaravel, color: "#FF2D20" },
    { name: "Flutter", Icon: SiFlutter, color: "#54C5F8" },
  ],
  [
    { name: "Tailwind", Icon: SiTailwindcss, color: "#38BDF8" },
    { name: "Figma", Icon: SiFigma, color: "#F24E1E" },
    { name: "Canva", Icon: SiCanva, color: "#00C4CC" },
    { name: "After Effects", Icon: SiAdobeaftereffects, color: "#9999FF" },
    { name: "Premiere Pro", Icon: SiAdobepremierepro, color: "#9999FF" },
    { name: "Photoshop", Icon: SiAdobephotoshop, color: "#31A8FF" },
    { name: "Unity", Icon: SiUnity, color: "#FFFFFF" },
    { name: "TensorFlow", Icon: SiTensorflow, color: "#FF6F00" },
    { name: "PyTorch", Icon: SiPytorch, color: "#EE4C2C" },
    { name: "OpenCV", Icon: SiOpencv, color: "#5C3EE8" },
  ],
  [
    { name: "Research", Icon: TbReportSearch, color: "#FBBF24" },
    { name: "Critical Thinking", Icon: TbBulb, color: "#FACC15" },
    { name: "Scientific Writing", Icon: MdOutlineMenuBook, color: "#A5B4FC" },
    { name: "Business Model Canvas", Icon: TbLayoutBoard, color: "#34D399" },
    { name: "Pitching", Icon: TbPresentation, color: "#F472B6" },
  ],
];

const wrap = (min, max, v) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

function Pill({ skill }) {
  const { name, Icon, color } = skill;
  return (
    <li className="skill-pill group/pill relative flex shrink-0 cursor-default items-center gap-3 overflow-hidden rounded-full border border-white/12 bg-white/[0.03] px-6 py-3.5 text-white/85 transition-[background-color,border-color,color,scale,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.06] hover:border-transparent hover:text-white hover:shadow-[0_10px_40px_-8px_rgba(238,77,27,0.7)] sm:px-7 sm:py-4">
      {/* isi oranye yang "mengembang" dari tengah saat hover */}
      <span
        aria-hidden
        className="absolute inset-0 scale-x-0 rounded-full transition-[scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/pill:scale-x-100"
        style={{ background: ORANGE }}
      />
      {/* ikon: abu-abu → warna asli dalam lingkaran gelap saat hover */}
      <span className="relative grid h-8 w-8 place-items-center rounded-full bg-white/[0.06] transition-colors duration-500 group-hover/pill:bg-[#0A0F1C]">
        <Icon
          size={17}
          className="text-white/45 transition-[color,rotate] duration-500 group-hover/pill:-rotate-12 group-hover/pill:[color:var(--c)]"
          style={{ "--c": color }}
        />
      </span>
      <span className="relative whitespace-nowrap text-[17px] font-semibold tracking-[-0.01em] sm:text-[20px]">
        {name}
      </span>
    </li>
  );
}

/* Satu baris pil: jalan terus, kecepatan & arah ikut scroll, melambat lalu berhenti saat di-hover */
function SkillRow({ list, baseVelocity }) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 300 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 5], { clamp: false });
  const hoverFactor = useSpring(1, { stiffness: 90, damping: 20 });
  const direction = useRef(1);
  const x = useTransform(baseX, (v) => `${wrap(-100 / COPIES, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const vf = velocityFactor.get();
    if (vf < 0) direction.current = -1;
    else if (vf > 0) direction.current = 1;
    let moveBy = direction.current * baseVelocity * (delta / 1000);
    moveBy += direction.current * Math.abs(moveBy) * Math.abs(vf) * Math.sign(baseVelocity);
    baseX.set(baseX.get() + moveBy * hoverFactor.get());
  });

  const items = Array.from({ length: COPIES }, () => list).flat();

  return (
    <div
      className="skills-row relative overflow-hidden py-2"
      onMouseEnter={() => hoverFactor.set(0)}
      onMouseLeave={() => hoverFactor.set(1)}
    >
      <motion.ul className="flex w-max items-center gap-4" style={{ x }}>
        {items.map((s, i) => (
          <Pill key={`${s.name}-${i}`} skill={s} />
        ))}
      </motion.ul>
    </div>
  );
}

export default function Skills() {
  // Saat lembaran terang Portfolio naik, isi Skills "tenggelam": turun pelan, mengecil, meredup, blur.
  const reduce = useReducedMotion();
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["end end", "end start"] });
  const sink = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.6 });
  // baru tenggelam setelah lembaran terang menutupi ±sepertiga layar
  const sinkY = useTransform(sink, [0.3, 1], [0, 200]);
  const sinkScale = useTransform(sink, [0.3, 1], [1, 0.9]);
  const sinkOpacity = useTransform(sink, [0.35, 0.95], [1, 0.2]);
  const sinkBlur = useTransform(sink, [0.4, 0.95], ["blur(0px)", "blur(6px)"]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        id="skills"
        aria-labelledby="skills-title"
        className={`${grotesk.className} relative overflow-hidden bg-[#0A0F1C] py-24 sm:py-32`}
      >
        {/* cahaya samar di belakang baris tengah */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[62%] h-[340px] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.12] blur-[120px]"
          style={{ background: ORANGE }}
        />

        <motion.div
          className="relative origin-top"
          style={reduce ? undefined : { y: sinkY, scale: sinkScale, opacity: sinkOpacity, filter: sinkBlur }}
        >
        <div className="relative mx-auto mb-12 max-w-screen-xl px-5 sm:mb-16 sm:px-8 lg:px-16">
          <motion.p
            className="mb-3 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.3em]"
            style={{ color: ORANGE }}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <span className="h-px w-6" style={{ background: ORANGE }} />
            Keahlian
          </motion.p>
          <h2
            id="skills-title"
            className={`${display.className} flex flex-wrap gap-x-[0.22em] text-[clamp(2.8rem,7vw,5.5rem)] leading-[0.9]`}
          >
            {["Tools", "&", "Keahlian"].map((w, i) => (
              <span key={w} className="inline-block overflow-hidden pb-1">
                <motion.span
                  className="inline-block bg-gradient-to-r from-white/45 via-white to-white bg-clip-text text-transparent"
                  initial={{ y: "105%", filter: "blur(8px)" }}
                  whileInView={{ y: "0%", filter: "blur(0px)" }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 1, ease: EASE, delay: 0.15 + i * 0.08 }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h2>
        </div>

        {/* 3 baris berganti arah: kanan, kiri, kanan */}
        <div className="skills-marquee relative flex flex-col gap-3 sm:gap-4">
          {ROWS.map((row, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: i % 2 ? 80 : -80, filter: "blur(10px)" }}
              whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 1.2, ease: EASE, delay: 0.2 + i * 0.12 }}
            >
              <SkillRow list={row} baseVelocity={i % 2 ? -1.6 : 1.6} />
            </motion.div>
          ))}
        </div>
        </motion.div>
      </section>
    </MotionConfig>
  );
}
