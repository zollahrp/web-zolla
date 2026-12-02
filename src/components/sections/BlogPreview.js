"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bebas_Neue, Space_Grotesk } from "next/font/google";
import { MotionConfig, motion } from "motion/react";

const display = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });

const ORANGE = "#EE4D1B";
const EASE = [0.16, 1, 0.3, 1];
const SHOW = 3;

const slugOf = (b) => `/blog/${encodeURIComponent(b.title.toLowerCase().replace(/\s+/g, "-"))}`;
const dateOf = (d) =>
  new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

function reveal(i) {
  return {
    initial: { opacity: 0, y: 60, filter: "blur(10px)" },
    whileInView: { opacity: 1, y: 0, filter: "blur(0px)" },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 1.1, ease: EASE, delay: 0.1 + i * 0.1 },
  };
}

/* Kartu tulisan: gambar zoom-out pelan saat hover, garis oranye tergambar, panah berputar */
function BlogCard({ b, i }) {
  return (
    <motion.li {...reveal(i)}>
      <Link href={slugOf(b)} className="group block outline-none">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-200 ring-1 ring-black/5">
          {b.image && (
            <Image
              src={b.image}
              alt={b.title}
              fill
              sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 400px"
              className="object-cover transition-[scale,filter] duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] [scale:1.08] group-hover:[scale:1] group-hover:brightness-95"
            />
          )}
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-800 backdrop-blur">
            {b.category}
          </span>
          <span className="absolute bottom-4 right-4 grid h-11 w-11 translate-y-3 place-items-center rounded-full text-white opacity-0 shadow-lg transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 group-hover:opacity-100" style={{ background: ORANGE }}>
            <span className="transition-transform duration-500 group-hover:rotate-45">↗</span>
          </span>
        </div>

        <div className="relative mt-5 border-b border-neutral-900/10 pb-5">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-neutral-400">
            {dateOf(b.created_at)} · {b.views || 0}x dibaca
          </p>
          <h3 className="mt-2 text-[20px] font-bold leading-snug tracking-[-0.01em] text-neutral-900 transition-colors duration-300 group-hover:text-[#EE4D1B] sm:text-[22px]">
            {b.title}
          </h3>
          {b.excerpt && <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-neutral-500">{b.excerpt}</p>}
          <span
            aria-hidden
            className="absolute -bottom-px left-0 h-[2px] w-full origin-left scale-x-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
            style={{ background: ORANGE }}
          />
        </div>
      </Link>
    </motion.li>
  );
}

/* Petak ajakan "Semua tulisan" — mengisi slot kalau tulisan belum sampai 3 */
function AllPostsTile({ i }) {
  return (
    <motion.li {...reveal(i)} className="h-full">
      <Link
        href="/blog"
        className="group relative flex aspect-[4/3] h-auto flex-col justify-between overflow-hidden rounded-2xl bg-neutral-900 p-7 text-white outline-none"
      >
        <span
          aria-hidden
          className="absolute inset-0 origin-bottom scale-y-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
          style={{ background: ORANGE }}
        />
        <span className="relative text-[12px] font-semibold uppercase tracking-[0.25em] text-white/60 transition-colors duration-500 group-hover:text-white/85">
          Blog
        </span>
        <span className="relative">
          <span className={`${display.className} block text-[clamp(2.4rem,3.6vw,3.4rem)] leading-[0.9]`}>
            Baca semua
            <br />
            tulisan saya
          </span>
          <span className="mt-5 inline-grid h-12 w-12 place-items-center rounded-full border border-white/30 text-lg transition-all duration-500 group-hover:rotate-45 group-hover:border-white group-hover:bg-white group-hover:text-neutral-900">
            ↗
          </span>
        </span>
      </Link>
    </motion.li>
  );
}

export default function BlogPreview() {
  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    let alive = true;
    fetch("/api/blogs")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (!alive || !Array.isArray(data)) return;
        setBlogs([...data].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, SHOW));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <section id="blogs" aria-labelledby="blogs-title" className={`${grotesk.className} relative bg-white py-24 sm:py-32`}>
        <div className="mx-auto max-w-screen-xl px-5 sm:px-8 lg:px-16">
          <div className="mb-12 flex items-end justify-between gap-6 sm:mb-16">
            <div>
              <motion.p
                className="mb-3 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.3em]"
                style={{ color: ORANGE }}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: EASE }}
              >
                <span className="h-px w-6" style={{ background: ORANGE }} />
                Blog
              </motion.p>
              <h2
                id="blogs-title"
                className={`${display.className} flex flex-wrap gap-x-[0.22em] text-[clamp(2.8rem,7vw,5.5rem)] leading-[0.9] text-neutral-900`}
              >
                {["Tulisan", "Terbaru"].map((w, i) => (
                  <span key={w} className="inline-block overflow-hidden pb-1">
                    <motion.span
                      className="inline-block"
                      initial={{ y: "105%", filter: "blur(8px)" }}
                      whileInView={{ y: "0%", filter: "blur(0px)" }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, ease: EASE, delay: 0.15 + i * 0.08 }}
                    >
                      {w}
                    </motion.span>
                  </span>
                ))}
              </h2>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
            >
              <Link
                href="/blog"
                className="group mb-2 hidden shrink-0 items-center gap-2 rounded-full border border-neutral-900/15 px-5 py-2.5 text-[13px] font-semibold text-neutral-900 transition-colors duration-300 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white sm:flex"
              >
                Semua tulisan
                <span className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">↗</span>
              </Link>
            </motion.div>
          </div>

          <ul className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {blogs.map((b, i) => (
              <BlogCard key={b.id ?? b.title} b={b} i={i} />
            ))}
            {blogs.length > 0 && blogs.length < SHOW && <AllPostsTile i={blogs.length} />}
          </ul>
        </div>
      </section>
    </MotionConfig>
  );
}
