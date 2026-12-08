"use client";
import { useT } from "@/lib/i18n";

import Image from "next/image";
import { Space_Grotesk } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import {
  IconAugmentedReality,
  IconBulb,
  IconCoffee,
  IconDiamond,
  IconFish,
  IconHandStop,
  IconLeaf,
  IconSchool,
  IconShirt,
} from "@tabler/icons-react";

const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });
const ORANGE = "#EE4D1B";
const EASE = [0.16, 1, 0.3, 1];
const COPIES = 3; // daftar diulang 3x supaya layar lebar pun tidak pernah kosong

/**
 * Klien & proyek yang pernah ditangani (dari data Experience & Portfolio).
 * Punya file logo asli? Taruh di /public/img/clients lalu isi `logo`,
 * misalnya logo: "/img/clients/gliso.svg" — logo asli langsung dipakai.
 */
const CLIENTS = [
  { name: "Puna Indonesia", Icon: IconBulb, color: "#F59E0B" },
  { name: "SV IPB University", Icon: IconSchool, color: "#1E3A8A" },
  { name: "Liza Collection", Icon: IconShirt, color: "#DB2777" },
  { name: "Denias Cafe", Icon: IconCoffee, color: "#92400E" },
  { name: "Gliso", Icon: IconDiamond, color: "#0EA5E9" },
  { name: "Fishco", Icon: IconFish, color: "#0284C7" },
  { name: "MAUNA", Icon: IconHandStop, color: "#7C3AED" },
  { name: "Limbo AR", Icon: IconAugmentedReality, color: "#0F766E" },
  { name: "Lingkar Hijau", Icon: IconLeaf, color: "#16A34A" },
];

// geser nilai ke dalam rentang [min, max) — untuk loop tanpa putus
const wrap = (min, max, v) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

function useReducedMotionSafe() {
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

function ClientLogo({ client }) {
  const { name, Icon, color, logo } = client;
  return (
    <li className="client-logo flex shrink-0 cursor-default items-center px-7 transition-[opacity,filter,scale] duration-500 ease-out sm:px-9">
      {logo ? (
        <span className="relative block h-11 w-32">
          <Image src={logo} alt={name} fill sizes="128px" className="object-contain" />
        </span>
      ) : (
        <span className="flex items-center gap-2.5" title={name}>
          <span
            className="grid h-10 w-10 place-items-center rounded-full text-white shadow-[inset_0_-6px_12px_rgba(0,0,0,0.18)]"
            style={{ background: color }}
          >
            <Icon size={20} stroke={1.8} />
          </span>
          <span className="whitespace-nowrap text-[17px] font-bold leading-none tracking-[-0.02em] text-neutral-800">
            {name}
          </span>
        </span>
      )}
    </li>
  );
}

/**
 * Satu baris marquee yang kecepatannya bereaksi pada scroll:
 * makin cepat scroll → makin cepat jalan, arah ikut berbalik, melambat saat di-hover.
 */
function VelocityRow({ list, baseVelocity, reduce }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 300 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], { clamp: false });
  const hoverFactor = useSpring(1, { stiffness: 120, damping: 20 });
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
      className="clients-marquee clients-row relative overflow-hidden"
      onMouseEnter={() => hoverFactor.set(0.18)}
      onMouseLeave={() => hoverFactor.set(1)}
    >
      <motion.ul className="flex w-max items-center py-4" style={{ x }}>
        {items.map((c, i) => (
          <ClientLogo key={`${c.name}-${i}`} client={c} />
        ))}
      </motion.ul>
    </div>
  );
}

export default function ClientsMarquee() {
  const t = useT();
  const reduce = useReducedMotionSafe();

  // Saat lembaran gelap Services naik, marquee "tenggelam": turun pelan, mengecil, meredup, blur.
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["end end", "end start"] });
  const sink = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.6 });
  // baru tenggelam saat marquee sudah lewat bagian atas layar — sebelum itu tetap tajam & terbaca
  const sinkY = useTransform(sink, [0.6, 1], [0, 100]);
  const sinkScale = useTransform(sink, [0.6, 1], [1, 0.92]);
  const sinkOpacity = useTransform(sink, [0.7, 1], [1, 0.3]);
  const sinkBlur = useTransform(sink, [0.75, 1], ["blur(0px)", "blur(5px)"]);

  return (
    <section
      ref={sectionRef}
      aria-label={t({ id: "Klien dan proyek yang pernah ditangani", en: "Clients and projects I've worked on" })}
      className={`${grotesk.className} relative w-full overflow-hidden bg-[#EEEEEE] py-12`}
    >
      <motion.div
        style={reduce ? undefined : { y: sinkY, scale: sinkScale, opacity: sinkOpacity, filter: sinkBlur }}
        className="origin-top"
      >
      <motion.div
        className="mx-auto mb-4 flex max-w-6xl items-center justify-center gap-3 px-5 text-center sm:px-8"
        initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        <span className="h-px w-10 bg-neutral-300" />
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: ORANGE }} />
          {t({ id: `Dipercaya ${CLIENTS.length}+ klien & kolaborasi`, en: `Trusted by ${CLIENTS.length}+ clients & collaborators` })}
        </p>
        <span className="h-px w-10 bg-neutral-300" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 1.2, ease: EASE, delay: 0.1 }}
      >
        {/* baris atas ke kiri, baris bawah ke kanan */}
        <VelocityRow list={CLIENTS} baseVelocity={-2.2} reduce={reduce} />
        <VelocityRow list={[...CLIENTS].reverse()} baseVelocity={2.2} reduce={reduce} />
      </motion.div>
      </motion.div>
    </section>
  );
}
