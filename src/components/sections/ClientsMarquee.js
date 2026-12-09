"use client";
import { useT } from "@/lib/i18n";
import { useClients } from "@/lib/clients";

import { Space_Grotesk } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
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
 * Daftar bawaan — dipakai selama tabel `clients` belum dibuat / masih kosong.
 * Klien sebenarnya diatur di dashboard (/zaga/clients): nama + upload logo.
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

// warna lingkaran inisial untuk klien yang belum punya logo (tetap sama untuk nama yang sama)
const PALETTE = ["#F59E0B", "#1E3A8A", "#DB2777", "#92400E", "#0EA5E9", "#7C3AED", "#0F766E", "#16A34A", "#EE4D1B"];
const colorOf = (name = "") => PALETTE[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length];

function ClientLogo({ client }) {
  const { name, Icon, logo } = client;
  const color = client.color || colorOf(name);
  return (
    <li className="client-logo flex shrink-0 cursor-default items-center px-7 transition-[opacity,filter,scale] duration-500 ease-out sm:px-9">
      {logo ? (
        <LogoImage src={logo} name={name} />
      ) : (
        <span className="flex items-center gap-2.5" title={name}>
          <span
            className="grid h-10 w-10 place-items-center rounded-full text-white shadow-[inset_0_-6px_12px_rgba(0,0,0,0.18)]"
            style={{ background: color }}
          >
            {Icon ? (
              <Icon size={20} stroke={1.8} />
            ) : (
              <span className="text-[15px] font-bold">{name.trim().charAt(0).toUpperCase()}</span>
            )}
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
 * Logo dengan lebar mengikuti bentuknya (tidak ada ruang kosong di kiri-kanan).
 * Logo lebar (wordmark, sudah berisi nama) tampil sendiri; logo bulat/kotak (lambang)
 * diberi nama di sampingnya — senada dengan klien tanpa logo.
 */
function LogoImage({ src, name }) {
  const [wide, setWide] = useState(null); // null = belum dimuat / belum tahu bentuknya
  return (
    <span className="relative flex items-center gap-2.5" title={name}>
      {/* skeleton selama logo dimuat */}
      {wide === null && (
        <span aria-hidden className="flex items-center gap-2.5">
          <span className="skeleton h-10 w-10 rounded-full" />
          <span className="skeleton h-4 w-24 rounded-full" />
        </span>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={name}
        decoding="async"
        draggable={false}
        ref={(el) => {
          // logo dari cache bisa sudah selesai sebelum React memasang onLoad
          if (el && el.complete && el.naturalWidth && wide === null) setWide(el.naturalWidth / el.naturalHeight >= 1.8);
        }}
        onLoad={(e) => setWide(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight >= 1.8)}
        onError={() => setWide(false)}
        className={`w-auto object-contain transition-opacity duration-500 ${
          wide === null ? "absolute h-10 opacity-0" : wide ? "h-9 max-w-[170px] opacity-100" : "h-10 max-w-[64px] opacity-100"
        }`}
      />
      {wide === false && (
        <span className="whitespace-nowrap text-[17px] font-bold leading-none tracking-[-0.02em] text-neutral-800">{name}</span>
      )}
    </span>
  );
}

/* Barisan skeleton selama daftar klien diambil dari database */
function SkeletonRow() {
  return (
    <div className="clients-row flex justify-center gap-14 overflow-hidden py-4" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <span key={i} className="flex shrink-0 items-center gap-2.5">
          <span className="skeleton h-10 w-10 rounded-full" />
          <span className="skeleton h-4 rounded-full" style={{ width: `${70 + ((i * 37) % 60)}px` }} />
        </span>
      ))}
    </div>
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
  // animasi hanya jalan saat baris terlihat di layar (hemat CPU/GPU saat di-scroll jauh)
  const rowRef = useRef(null);
  const inView = useInView(rowRef, { margin: "150px 0px" });

  useAnimationFrame((_, delta) => {
    if (reduce || !inView) return;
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
      ref={rowRef}
      className="clients-marquee clients-row relative overflow-hidden"
      onMouseEnter={() => hoverFactor.set(0.18)}
      onMouseLeave={() => hoverFactor.set(1)}
    >
      <motion.ul className="flex w-max items-center py-4" style={{ x }}>
        {items.map((c, i) => (
          <ClientLogo key={`${c.id ?? c.name}-${i}`} client={c} />
        ))}
      </motion.ul>
    </div>
  );
}

export default function ClientsMarquee() {
  const t = useT();
  const reduce = useReducedMotionSafe();
  // dari dashboard; kalau tabel belum ada / kosong → daftar bawaan
  const fromDb = useClients(); // undefined = masih memuat
  const loading = fromDb === undefined;
  const list = fromDb && fromDb.length ? fromDb : CLIENTS;

  // Saat lembaran gelap Services naik, marquee "tenggelam": turun pelan, mengecil, meredup.
  // (tanpa blur — blur pada seluruh section berat saat di-scroll, terutama di Mac/Retina)
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["end end", "end start"] });
  const sink = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.6 });
  // baru tenggelam saat marquee sudah lewat bagian atas layar — sebelum itu tetap tajam & terbaca
  const sinkY = useTransform(sink, [0.6, 1], [0, 100]);
  const sinkScale = useTransform(sink, [0.6, 1], [1, 0.92]);
  const sinkOpacity = useTransform(sink, [0.7, 1], [1, 0.3]);

  return (
    <section
      ref={sectionRef}
      aria-label={t({ id: "Tempat kerja & kolaborasi", en: "Workplaces & collaborations" })}
      className={`${grotesk.className} relative w-full overflow-hidden bg-[#EEEEEE] py-12`}
    >
      <motion.div
        style={reduce ? undefined : { y: sinkY, scale: sinkScale, opacity: sinkOpacity }}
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
          {t({ id: "Pernah bekerja & berkolaborasi dengan", en: "Worked & collaborated with" })}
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
        {loading ? (
          <>
            <SkeletonRow />
            <SkeletonRow />
          </>
        ) : (
          <>
            <VelocityRow list={list} baseVelocity={-2.2} reduce={reduce} />
            <VelocityRow list={[...list].reverse()} baseVelocity={2.2} reduce={reduce} />
          </>
        )}
      </motion.div>
      </motion.div>
    </section>
  );
}
