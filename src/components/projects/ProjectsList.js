"use client";

import SkeletonImage from "@/components/ui/SkeletonImage";
import Image from "next/image";
import { Bebas_Neue } from "next/font/google";
import { motion } from "motion/react";
import Link from "next/link";
import { useLocale, useT, pick, translateDate, translateCategory, localHref } from "@/lib/i18n";

const display = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "swap" });
const EASE = [0.16, 1, 0.3, 1];

const yearOf = (d = "") => d.match(/\d{4}(?!.*\d{4})/)?.[0] ?? "";

/** Grid kartu proyek (gaya sama dengan galeri "Proyek Pilihan" di beranda). */
export default function ProjectsList({ projects }) {
  return (
    <motion.ul
      className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:gap-x-12 lg:gap-y-20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
    >
      {projects.map((p, i) => (
        <Card key={p.id} p={p} i={i} />
      ))}
    </motion.ul>
  );
}

function Card({ p, i }) {
  const locale = useLocale();
  const t = useT();
  const title = pick(p, "title", locale);
  const desc = pick(p, "desc", locale);
  const cats = (Array.isArray(p.category) ? p.category : [p.category].filter(Boolean)).map((c) => translateCategory(c, locale));
  const [cover, hover] = p.image || [];

  return (
    <motion.li
      // kartu di kolom kanan turun sedikit → ritme "zig-zag" seperti majalah
      className={i % 2 === 1 ? "sm:mt-20" : ""}
      initial={{ opacity: 0, y: 50, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1, ease: EASE, delay: (i % 2) * 0.08 }}
    >
      <Link
        href={localHref(`/projects/${p.id}`, locale)}
        onClick={() => {
          try {
            sessionStorage.setItem("zolla:from-list", "1"); // supaya "Kembali" di detail = history back
          } catch {}
        }}
        aria-label={`${t({ id: "Lihat detail proyek", en: "View project details" })} ${title}`}
        className="group block outline-none"
      >
        {/* gambar: sampul, berganti ke gambar kedua saat hover */}
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-neutral-200 shadow-[0_30px_60px_-30px_rgba(15,23,42,0.45)] ring-1 ring-black/5">
          {cover && (
            <SkeletonImage
              src={cover}
              alt={title}
              fill
              sizes="(max-width: 640px) 92vw, (max-width: 1280px) 46vw, 600px"
              className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          )}
          {hover && (
            <Image
              src={hover}
              alt=""
              fill
              sizes="(max-width: 640px) 92vw, (max-width: 1280px) 46vw, 600px"
              className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

          {/* nomor, jumlah gambar & panah */}
          <span className="absolute left-4 top-4 rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-neutral-900 backdrop-blur">
            {String(i + 1).padStart(2, "0")}
          </span>
          {(p.image?.length ?? 0) > 1 && (
            <span className="absolute right-4 top-4 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur">
              {p.image.length} {t({ id: "gambar", en: "images" })}
            </span>
          )}
          <span className="absolute bottom-4 right-4 grid h-12 w-12 translate-y-3 place-items-center rounded-full bg-[#EE4D1B] text-lg text-white opacity-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 group-hover:opacity-100">
          →
          </span>
        </div>

        {/* teks */}
        <div className="mt-5 flex items-start justify-between gap-4">
          <h2
            className={`${display.className} line-clamp-2 text-[clamp(1.9rem,3vw,2.6rem)] leading-[0.95] text-neutral-900 transition-colors duration-300 group-hover:text-[#EE4D1B]`}
          >
            {title}
          </h2>
          <span className="shrink-0 pt-1 text-[12px] font-semibold tabular-nums text-neutral-400">{yearOf(p.date)}</span>
        </div>
        <p className="mt-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
          {cats.join(" · ")}
          {p.date && <span className="font-medium normal-case tracking-normal text-neutral-400"> — {translateDate(p.date, locale)}</span>}
        </p>
        {desc && <p className="mt-3 line-clamp-2 text-[14px] leading-relaxed text-neutral-600">{desc}</p>}
        {p.tech?.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {p.tech.map((tech) => (
              <li key={tech} className="rounded-full border border-neutral-900/10 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-neutral-500">
                {tech}
              </li>
            ))}
          </ul>
        )}
      </Link>
    </motion.li>
  );
}
