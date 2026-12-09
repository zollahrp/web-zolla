"use client";
import { useT } from "@/lib/i18n";

import { Space_Grotesk } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import {
  MotionConfig,
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";

const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });
const SEEN_KEY = "zolla:preloader-seen";

// kurva yang lembut — tidak ada gerakan yang berhenti mendadak
const EXPO = [0.16, 1, 0.3, 1];
const SILK = [0.65, 0, 0.35, 1];

// Logo ZH digambar ulang sebagai vektor (tanpa file gambar → ringan & tajam)
export const LOGO_PATHS = [
  "M488 432 L1142 432 L657 1250 L1117 1252 C1075 1290 1057 1340 1056 1390 L1056 1447 L315 1447 L800 623 L425 622 C465 590 488 530 488 480 Z",
  "M1240 432 L1438 432 L1438 778 L1198 1085 L918 1085 C955 1055 985 990 985 940 L985 887 L1240 885 Z",
  "M1438 888 L1438 1447 L1240 1447 L1241 1137 Z",
];
const TOP = 432;
const BOTTOM = 1447;
const BRAND = "ZOLLAHRP";

// Logo = gabungan huruf Z dan H. Tiap potongan mulai terpisah lalu menyatu.
const PIECES = [
  { d: LOGO_PATHS[0], from: { x: -520, y: 60, rotate: -18 } }, // Z dari kiri
  { d: LOGO_PATHS[1], from: { x: 480, y: -300, rotate: 16 } }, // bagian atas H dari kanan atas
  { d: LOGO_PATHS[2], from: { x: 460, y: 340, rotate: -14 } }, // kaki H dari kanan bawah
];
const MERGE_AT = 0.8; // detik saat potongan mulai bergerak menyatu
const MERGED = 1.25; // kira-kira saat logo sudah terkunci utuh

// garis konstruksi: kotak bantu, garis tengah vertikal & horizontal, lingkaran bantu
const GUIDES = [
  "M300 417 H1453 V1462 H300 Z",
  "M876 380 L876 1500",
  "M260 940 L1490 940",
  "M316 940 A560 560 0 1 0 1436 940 A560 560 0 1 0 316 940",
];

const TICKS = [
  { d: "M300 477 V417 H360", o: "300px 417px" },
  { d: "M1393 417 H1453 V477", o: "1453px 417px" },
  { d: "M1453 1402 V1462 H1393", o: "1453px 1462px" },
  { d: "M360 1462 H300 V1402", o: "300px 1462px" },
];

function waitForPageLoad() {
  // cukup tunggu yang terlihat pertama kali: font + foto hero. Gambar lain (galeri, logo, dll.)
  // dimuat menyusul dengan skeleton, jadi tidak perlu menahan pengunjung.
  const fonts = document.fonts?.ready ?? Promise.resolve();
  const heroImg = document.querySelector('img[fetchpriority="high"]');
  const hero =
    !heroImg || heroImg.complete
      ? Promise.resolve()
      : new Promise((r) => {
          heroImg.addEventListener("load", r, { once: true });
          heroImg.addEventListener("error", r, { once: true });
        });
  // jangan pernah menahan pengunjung lebih dari 2 detik
  const cap = new Promise((r) => setTimeout(r, 2000));
  return Promise.race([Promise.all([fonts, hero]), cap]);
}

/**
 * Preloader bergaya sketsa di atas kaca blur: garis konstruksi + logo ZH tergambar,
 * isi logo naik seperti cairan mengikuti progres, lalu memudar dengan lembut.
 */
export default function Preloader({ onDone }) {
  const t = useT();
  const [loading, setLoading] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [pct, setPct] = useState(0);

  // progres mentah → dihaluskan pegas supaya semua yang mengikutinya bergerak luwes
  const raw = useMotionValue(0);
  const smooth = useSpring(raw, { stiffness: 55, damping: 18, mass: 0.9 });
  const liquidY = useTransform(smooth, (v) => BOTTOM - ((BOTTOM - TOP + 40) * v) / 100);
  const barWidth = useTransform(smooth, (v) => `${v}%`);

  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {}
    if (seen) {
      setLoading(false);
      doneRef.current?.();
      return;
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const unsub = smooth.on("change", (v) => setPct(Math.min(100, Math.round(v))));
    let cancelled = false;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    (async () => {
      // 1) naik cepat di awal lalu melambat
      await animate(raw, 82, { duration: reduce ? 0.3 : 1.4, ease: [0.25, 0.1, 0.25, 1], delay: reduce ? 0 : MERGED });
      // 2) sambil menunggu halaman siap, tetap merayap pelan (tidak pernah "macet")
      const creep = animate(raw, 97, { duration: 6, ease: "easeOut" });
      await waitForPageLoad();
      creep.stop();
      if (cancelled) return;
      // 3) tuntaskan ke 100 dengan halus
      await animate(raw, 100, { duration: reduce ? 0.1 : 0.6, ease: EXPO });
      await wait(reduce ? 50 : 650); // beri waktu pegas & cairan menyusul penuh
      if (cancelled) return;

      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {}
      setLeaving(true);
      document.documentElement.style.overflow = prevOverflow;
      await wait(reduce ? 0 : 260);
      if (cancelled) return;
      doneRef.current?.(); // intro hero mulai saat kaca blur menipis
      await wait(1000);
      if (!cancelled) setLoading(false);
    })();

    return () => {
      cancelled = true;
      unsub();
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [raw, smooth]);

  if (!loading) return null;

  return (
    <MotionConfig reducedMotion="user">
      {/* lapisan kaca blur — menipis perlahan saat keluar */}
      <motion.div
        data-preloader
        role="status"
        aria-label={t({ id: "Memuat halaman", en: "Loading page" })}
        className={`${grotesk.className} fixed inset-0 z-[200] flex select-none flex-col items-center justify-center ${
          leaving ? "pointer-events-none" : ""
        }`}
        initial={false}
        animate={
          leaving
            ? { backgroundColor: "rgba(255,255,255,0)", backdropFilter: "blur(0px) saturate(1)" }
            : { backgroundColor: "rgba(255,255,255,0.35)", backdropFilter: "blur(40px) saturate(1.5)" }
        }
        style={{ backgroundColor: "rgba(255,255,255,0.35)", backdropFilter: "blur(40px) saturate(1.5)", WebkitBackdropFilter: "blur(40px) saturate(1.5)" }}
        transition={{ duration: 1, ease: SILK, delay: leaving ? 0.15 : 0 }}
      >
        <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-white/60 blur-[90px]" />

        {/* isi: masuk dari blur, keluar membesar & mengabur */}
        <motion.div
          className="relative flex flex-col items-center"
          initial={{ opacity: 0, scale: 0.9, y: 10, filter: "blur(12px)" }}
          animate={
            leaving
              ? { opacity: 0, scale: 1.08, y: -6, filter: "blur(10px)" }
              : { opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }
          }
          transition={
            leaving
              ? { duration: 0.6, ease: SILK }
              : { type: "spring", stiffness: 110, damping: 18, mass: 0.9 }
          }
        >
          {/* logo "bernapas" pelan */}
          <motion.div
            className="relative h-28 w-28 sm:h-32 sm:w-32"
            animate={{ y: [0, -4, 0], rotate: [0, -0.6, 0] }}
            transition={{ duration: 3.4, ease: "easeInOut", repeat: Infinity }}
          >
            <svg
              viewBox="230 350 1290 1180"
              className="h-full w-full overflow-visible drop-shadow-[0_10px_22px_rgba(15,23,42,0.18)]"
              fill="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="pl-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0F172A" />
                  <stop offset="50%" stopColor="#64748B" />
                  <stop offset="100%" stopColor="#0F172A" />
                </linearGradient>
                <linearGradient id="pl-liquid" x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#0F172A" stopOpacity="0.95" />
                  <stop offset="75%" stopColor="#334155" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.9" />
                </linearGradient>
                <clipPath id="pl-logo-clip">
                  {LOGO_PATHS.map((d) => (
                    <path key={d} d={d} />
                  ))}
                </clipPath>
              </defs>

              {/* 1. garis konstruksi ala blueprint */}
              <g stroke="#334155" strokeWidth="3">
                {GUIDES.map((d, i) => (
                  <motion.path
                    key={d}
                    d={d}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.28 }}
                    transition={{
                      pathLength: { duration: 1.4, ease: SILK, delay: MERGED + i * 0.1 },
                      opacity: { duration: 1.2, ease: EXPO, delay: MERGED + i * 0.1 },
                    }}
                  />
                ))}
              </g>
              <motion.line
                x1="1142" y1="432" x2="315" y2="1447"
                stroke="#334155" strokeWidth="3" strokeDasharray="14 14"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.3 }}
                transition={{ duration: 1.2, ease: EXPO, delay: MERGED + 0.4 }}
              />

              {/* tanda sudut — mekar dari tiap pojok */}
              {TICKS.map((t, i) => (
                <motion.path
                  key={t.d}
                  d={t.d}
                  stroke="url(#pl-stroke)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  style={{ transformOrigin: t.o }}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 180, damping: 16, delay: MERGED + 0.15 + i * 0.07 }}
                />
              ))}

              {/* 2. isi logo naik seperti cairan, dengan dua lapis ombak */}
              <motion.g
                clipPath="url(#pl-logo-clip)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, ease: EXPO, delay: MERGED }}
              >
                <motion.rect x="280" width="1200" height="1200" fill="url(#pl-liquid)" style={{ y: liquidY }} />
                <motion.g style={{ y: liquidY }}>
                  <path
                    d="M-20 0 Q 130 -30 280 0 T 580 0 T 880 0 T 1180 0 T 1480 0 T 1780 0 V 34 H -20 Z"
                    fill="#94A3B8"
                    opacity="0.45"
                    className="pl-wave-slow"
                  />
                  <path
                    d="M280 0 Q 430 -24 580 0 T 880 0 T 1180 0 T 1480 0 T 1780 0 V 26 H 280 Z"
                    fill="#CBD5E1"
                    opacity="0.6"
                    className="pl-wave"
                  />
                </motion.g>
              </motion.g>

              {/* riak cincin saat potongan menyatu */}
              <motion.circle
                cx="876"
                cy="940"
                r="620"
                stroke="#334155"
                strokeWidth="4"
                style={{ transformOrigin: "876px 940px" }}
                initial={{ opacity: 0, scale: 0.55 }}
                animate={{ opacity: [0, 0.35, 0], scale: [0.55, 1.15, 1.3] }}
                transition={{ duration: 1.1, ease: EXPO, delay: MERGED - 0.1 }}
              />

              {/* 3. potongan Z & H — tergambar sambil melayang terpisah, lalu menyatu */}
              <motion.g
                style={{ transformOrigin: "876px 940px" }}
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.07, 1] }}
                transition={{ duration: 0.7, ease: SILK, delay: MERGED - 0.15, times: [0, 0.4, 1] }}
              >
                {PIECES.map((p, i) => (
                  <motion.g
                    key={p.d}
                    style={{ transformBox: "fill-box", transformOrigin: "center" }}
                    initial={{ ...p.from, opacity: 0 }}
                    animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                    transition={{
                      x: { type: "spring", stiffness: 120, damping: 13, mass: 0.9, delay: MERGE_AT + i * 0.06 },
                      y: { type: "spring", stiffness: 120, damping: 13, mass: 0.9, delay: MERGE_AT + i * 0.06 },
                      rotate: { type: "spring", stiffness: 110, damping: 12, delay: MERGE_AT + i * 0.06 },
                      opacity: { duration: 0.5, ease: EXPO, delay: 0.1 + i * 0.12 },
                    }}
                  >
                    {/* isian tipis supaya tiap potongan terbaca sebagai huruf saat masih terpisah */}
                    <motion.path
                      d={p.d}
                      fill="#0F172A"
                      initial={{ fillOpacity: 0 }}
                      animate={{ fillOpacity: [0, 0.1, 0] }}
                      transition={{ duration: 1.4, ease: "easeInOut", delay: 0.2 + i * 0.12, times: [0, 0.4, 1] }}
                    />
                    <motion.path
                      d={p.d}
                      stroke="url(#pl-stroke)"
                      strokeWidth="14"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.1, ease: SILK, delay: 0.1 + i * 0.12 }}
                    />
                  </motion.g>
                ))}
              </motion.g>

              {/* 4. kilau di pojok logo — berputar sambil berkedip */}
              <motion.path
                d="M1438 300 Q 1438 360 1378 360 Q 1438 360 1438 420 Q 1438 360 1498 360 Q 1438 360 1438 300 Z"
                fill="#0F172A"
                style={{ transformOrigin: "1438px 360px" }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: [0.25, 1, 0.25], scale: [0.6, 1.1, 0.6], rotate: [0, 90, 180] }}
                transition={{ duration: 2.6, ease: "easeInOut", repeat: Infinity, delay: MERGED + 0.5 }}
              />
            </svg>
          </motion.div>

          {/* nama — huruf muncul satu per satu dari blur */}
          <div className="relative z-10 mt-5 space-y-2.5 text-center">
            <div className="flex items-center justify-center gap-2.5">
              <motion.span
                className="text-[10px] text-slate-500"
                initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                transition={{ duration: 0.9, ease: EXPO, delay: 0.9 }}
              >
                ✦
              </motion.span>
              <span className="flex text-[13px] font-normal uppercase tracking-[0.42em] text-slate-900" aria-label={BRAND}>
                {BRAND.split("").map((ch, i) => (
                  <motion.span
                    key={i}
                    aria-hidden="true"
                    initial={{ opacity: 0, y: 6, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 0.8, ease: EXPO, delay: 0.55 + i * 0.05 }}
                  >
                    {ch}
                  </motion.span>
                ))}
              </span>
              <motion.span
                className="text-[10px] text-slate-500"
                initial={{ opacity: 0, rotate: 90, scale: 0.5 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                transition={{ duration: 0.9, ease: EXPO, delay: 0.9 }}
              >
                ✦
              </motion.span>
            </div>

            {/* tagline merapat dari spasi lebar */}
            <motion.p
              className="text-[9px] font-normal uppercase text-slate-500"
              initial={{ opacity: 0, letterSpacing: "0.6em" }}
              animate={{ opacity: 1, letterSpacing: "0.32em" }}
              transition={{ duration: 1.4, ease: EXPO, delay: 0.85 }}
            >
              Engineering Ideas Into Impact
            </motion.p>

            {/* garis progres dengan kilau yang menyapu */}
            <motion.div
              className="relative mx-auto h-[1.5px] w-36 overflow-hidden rounded-full bg-slate-900/10"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 1, ease: EXPO, delay: 0.7 }}
            >
              <motion.div
                className="h-full bg-gradient-to-r from-slate-900 via-slate-400 to-slate-800"
                style={{ width: barWidth }}
              />
              <span className="pl-shimmer absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-transparent via-white/90 to-transparent" />
            </motion.div>

            <motion.p
              className="font-mono text-[9px] tracking-widest text-slate-500 tabular-nums"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1 }}
            >
              {pct}%
            </motion.p>
          </div>
        </motion.div>
      </motion.div>
    </MotionConfig>
  );
}
