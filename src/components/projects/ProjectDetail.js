"use client";

import SkeletonImage from "@/components/ui/SkeletonImage";
import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bebas_Neue, Space_Grotesk } from "next/font/google";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { IoArrowBack, IoChevronBack, IoChevronForward, IoClose } from "react-icons/io5";
import { localHref, pick, translateCategory, translateDate, useLocale, useT } from "@/lib/i18n";

const display = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });

const ORANGE = "#EE4D1B";
const EASE = [0.16, 1, 0.3, 1];

const MONTHS = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];
function dateValue(d = "") {
  const parts = [...String(d).toLowerCase().matchAll(/([a-z]+)\s+(\d{4})/g)];
  const last = parts.at(-1);
  if (!last) return Number(String(d).match(/\d{4}/)?.[0] ?? 0) * 12;
  return Number(last[2]) * 12 + Math.max(0, MONTHS.indexOf(last[1]));
}
const catsOf = (p) => (Array.isArray(p?.category) ? p.category : [p?.category].filter(Boolean));
const prettyUrl = (u = "") => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export default function ProjectDetail({ id }) {
  const router = useRouter();
  const locale = useLocale();
  const t = useT();

  const [all, setAll] = useState(null); // null = memuat
  const [lightbox, setLightbox] = useState(-1);

  useEffect(() => {
    let alive = true;
    fetch("/api/portfolio")
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => alive && setAll([...(Array.isArray(d) ? d : [])].sort((a, b) => dateValue(b.date) - dateValue(a.date))))
      .catch(() => alive && setAll([]));
    return () => {
      alive = false;
    };
  }, []);

  const index = useMemo(() => (all || []).findIndex((p) => String(p.id) === String(id)), [all, id]);
  const p = index >= 0 ? all[index] : null;
  const next = all && all.length > 1 && index >= 0 ? all[(index + 1) % all.length] : null;

  const back = () => {
    // datang dari daftar → kembali (posisi & filter daftar tetap); dibuka langsung → ke /projects
    let fromList = false;
    try {
      fromList = sessionStorage.getItem("zolla:from-list") === "1";
      sessionStorage.removeItem("zolla:from-list");
    } catch {}
    if (fromList) router.back();
    else router.push(localHref("/projects", locale));
  };

  if (all === null) return <Shell><LoadingState /></Shell>;
  if (!p)
    return (
      <Shell>
        <div className="py-32 text-center">
          <p className={`${display.className} text-6xl text-neutral-300`}>{t({ id: "Proyek tidak ditemukan", en: "Project not found" })}</p>
          <Link href={localHref("/projects", locale)} className="mt-6 inline-block font-semibold underline">
            {t({ id: "Lihat semua proyek", en: "See all projects" })}
          </Link>
        </div>
      </Shell>
    );

  const title = pick(p, "title", locale);
  const desc = pick(p, "desc", locale);
  const images = p.image || [];
  const cats = catsOf(p).map((c) => translateCategory(c, locale));

  return (
    <Shell>
      {/* kembali */}
      <motion.button
        type="button"
        onClick={back}
        className="group mb-10 inline-flex items-center gap-2 rounded-full border border-neutral-900/15 px-4 py-2 text-[13px] font-semibold text-neutral-900 transition-colors duration-300 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white"
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <IoArrowBack className="transition-transform duration-300 group-hover:-translate-x-0.5" />
        {t({ id: "Semua proyek", en: "All projects" })}
      </motion.button>

      {/* judul */}
      <motion.p
        className="mb-4 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.3em]"
        style={{ color: ORANGE }}
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: EASE, delay: 0.05 }}
      >
        <span className="h-px w-6" style={{ background: ORANGE }} />
        {cats.join(" · ") || t({ id: "Proyek", en: "Project" })}
      </motion.p>
      <motion.h1
        className={`${display.className} max-w-5xl text-[clamp(2.8rem,7vw,6rem)] leading-[0.9] text-neutral-900`}
        initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 1, ease: EASE, delay: 0.1 }}
      >
        {title}
      </motion.h1>

      {/* info singkat */}
      <motion.dl
        className="mt-10 grid grid-cols-2 gap-6 border-y border-neutral-900/10 py-6 sm:grid-cols-4"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.25 }}
      >
        <Meta label={t({ id: "Periode", en: "Period" })}>{translateDate(p.date, locale) || "—"}</Meta>
        <Meta label={t({ id: "Kategori", en: "Category" })}>{cats.join(", ") || "—"}</Meta>
        <Meta label={t({ id: "Teknologi", en: "Tech" })}>{(p.tech || []).join(", ").toUpperCase() || "—"}</Meta>
        <div className="col-span-2 flex items-center sm:col-span-1 sm:justify-end">
          {p.link ? (
            <a
              href={p.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-3 rounded-full px-5 py-3 text-[14px] font-semibold text-white transition-transform duration-300 hover:scale-[1.03]"
              style={{ background: ORANGE }}
            >
              {t({ id: "Kunjungi proyek", en: "Visit project" })}
              <span className="grid h-6 w-6 place-items-center rounded-full bg-white/20 transition-transform duration-300 group-hover:rotate-45">↗</span>
            </a>
          ) : (
            <span className="text-sm text-neutral-400">{t({ id: "Tautan belum tersedia", en: "No public link yet" })}</span>
          )}
        </div>
      </motion.dl>

      {/* deskripsi */}
      {desc && (
        <motion.p
          className="mt-10 max-w-3xl whitespace-pre-line text-[17px] leading-relaxed text-neutral-700 sm:text-[19px]"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
        >
          {desc}
        </motion.p>
      )}
      {p.link && (
        <p className="mt-3 text-sm text-neutral-400">
          {prettyUrl(p.link)}
        </p>
      )}

      {/* galeri: gambar pertama besar, sisanya grid; klik → layar penuh */}
      {images.length > 0 && (
        <div className="mt-14 grid gap-4 sm:mt-20 sm:grid-cols-2 sm:gap-6">
          {images.map((src, i) => (
            <motion.button
              key={src}
              type="button"
              onClick={() => setLightbox(i)}
              aria-label={`${t({ id: "Perbesar gambar", en: "Enlarge image" })} ${i + 1}`}
              className={`group relative overflow-hidden rounded-2xl bg-neutral-200 shadow-[0_30px_60px_-30px_rgba(15,23,42,0.45)] ring-1 ring-black/5 ${
                i === 0 ? "aspect-[16/9] sm:col-span-2" : "aspect-[16/10]"
              }`}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 1, ease: EASE, delay: i === 0 ? 0.4 : (i % 2) * 0.08 }}
            >
              <SkeletonImage
                src={src}
                alt={`${title} — ${i + 1}`}
                fill
                priority={i === 0}
                sizes={i === 0 ? "(max-width: 1280px) 92vw, 1150px" : "(max-width: 640px) 92vw, 570px"}
                className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
              />
              <span className="absolute bottom-4 right-4 rounded-full bg-black/55 px-3 py-1 text-[11px] font-medium text-white opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
                {String(i + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
              </span>
            </motion.button>
          ))}
        </div>
      )}

      {/* proyek berikutnya */}
      {next && <NextProject p={next} n={(index + 1) % all.length} total={all.length} />}

      <AnimatePresence>
        {lightbox >= 0 && <Lightbox images={images} index={lightbox} setIndex={setLightbox} title={title} />}
      </AnimatePresence>
    </Shell>
  );
}

/* Kartu besar menuju proyek berikutnya: gambar jadi latar, judul raksasa, panah bulat */
function NextProject({ p, n, total }) {
  const locale = useLocale();
  const t = useT();
  const cats = catsOf(p).map((c) => translateCategory(c, locale));
  const year = p.date?.match(/\d{4}(?!.*\d{4})/)?.[0];
  const pad = (v) => String(v).padStart(2, "0");

  return (
    <motion.div
      className="mt-24 sm:mt-32"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1, ease: EASE }}
    >
      <Link
        href={localHref(`/projects/${p.id}`, locale)}
        className="group relative isolate flex min-h-[340px] flex-col justify-between overflow-hidden rounded-3xl bg-[#0A0F1C] p-7 text-white sm:min-h-[420px] sm:p-12"
      >
        {/* gambar proyek berikutnya sebagai latar, memudar ke kiri */}
        {p.image?.[0] && (
          <div className="absolute inset-y-0 right-0 -z-10 w-full [mask-image:linear-gradient(to_left,#000_25%,transparent_85%)] sm:w-[70%]">
            <Image
              src={p.image[0]}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, 800px"
              className="object-cover opacity-40 transition-all duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:opacity-70"
            />
          </div>
        )}
        {/* grid halus & cahaya oranye */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(ellipse_at_bottom_left,#000_10%,transparent_65%)]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.06) 1px,transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-24 -z-10 h-80 w-80 rounded-full blur-[110px] transition-opacity duration-700 group-hover:opacity-60"
          style={{ background: ORANGE, opacity: 0.3 }}
        />

        {/* atas */}
        <div className="flex items-center justify-between gap-4 text-[12px] font-semibold uppercase tracking-[0.3em]">
          <span className="flex items-center gap-3" style={{ color: ORANGE }}>
            <span className="h-px w-6" style={{ background: ORANGE }} />
            {t({ id: "Proyek berikutnya", en: "Next project" })}
          </span>
          <span className="tabular-nums tracking-[0.2em] text-white/40">
            {pad(n + 1)} / {pad(total)}
          </span>
        </div>

        {/* bawah */}
        <div className="mt-16 flex items-end justify-between gap-6">
          <div className="min-w-0">
            <p
              className={`${display.className} line-clamp-2 max-w-4xl text-[clamp(2.8rem,8vw,7rem)] leading-[0.88] transition-colors duration-500 group-hover:text-[#EE4D1B]`}
            >
              {pick(p, "title", locale)}
            </p>
            <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.2em] text-white/50">
              {cats.join(" · ")}
              {year && ` · ${year}`}
            </p>
            {/* garis yang memanjang saat hover */}
            <span className="mt-5 block h-px w-16 bg-white/30 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-40 group-hover:bg-[#EE4D1B]" />
          </div>
          <span
            className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border border-white/20 text-2xl transition-colors duration-500 group-hover:border-transparent sm:h-24 sm:w-24 sm:text-3xl"
          >
            <span
              aria-hidden
              className="absolute inset-0 scale-0 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-100"
              style={{ background: ORANGE }}
            />
            {/* panah keluar ke kanan, panah baru masuk dari kiri */}
            <span className="relative transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-16">→</span>
            <span className="absolute -translate-x-16 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0">→</span>
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

function Shell({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <section className={`${grotesk.className} relative min-h-screen overflow-hidden bg-[#F3F5F9] pb-24 pt-28 sm:pt-32`}>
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
        <div className="relative mx-auto max-w-screen-xl px-5 sm:px-8 lg:px-16">{children}</div>
      </section>
    </MotionConfig>
  );
}

function Meta({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-400">{label}</dt>
      <dd className="mt-1.5 break-words text-[14px] font-medium text-neutral-900">{children}</dd>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="animate-pulse">
      <div className="mb-10 h-9 w-36 rounded-full bg-neutral-200" />
      <div className="h-4 w-40 rounded bg-neutral-200" />
      <div className="mt-4 h-20 w-3/4 rounded bg-neutral-200" />
      <div className="mt-10 h-16 rounded bg-neutral-200" />
      <div className="mt-14 aspect-[16/9] rounded-2xl bg-neutral-200" />
    </div>
  );
}

/* Gambar layar penuh: panah kiri/kanan, Esc untuk menutup */
function Lightbox({ images, index, setIndex, title }) {
  const t = useT();
  const go = useCallback((d) => setIndex((i) => (i + d + images.length) % images.length), [images.length, setIndex]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setIndex(-1);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [go, setIndex]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0A0F1C]/95 p-4 backdrop-blur-sm sm:p-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => setIndex(-1)}
      role="dialog"
      aria-modal="true"
    >
      <motion.div
        key={index}
        className="relative h-full w-full"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        <SkeletonImage
          key={images[index]}
          dark
          skeletonClassName="m-auto h-1/2 w-3/4 rounded-2xl"
          src={images[index]}
          alt={`${title} — ${index + 1}`}
          fill
          sizes="100vw"
          className="object-contain"
        />
      </motion.div>

      <button
        type="button"
        onClick={() => setIndex(-1)}
        aria-label={t({ id: "Tutup", en: "Close" })}
        className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white hover:text-neutral-900"
      >
        <IoClose size={22} />
      </button>
      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
            aria-label={t({ id: "Sebelumnya", en: "Previous" })}
            className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white hover:text-neutral-900 sm:left-6"
          >
            <IoChevronBack size={22} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
            aria-label={t({ id: "Berikutnya", en: "Next" })}
            className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white hover:text-neutral-900 sm:right-6"
          >
            <IoChevronForward size={22} />
          </button>
          <span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 text-[12px] font-medium tabular-nums text-white">
            {index + 1} / {images.length}
          </span>
        </>
      )}
    </motion.div>
  );
}
