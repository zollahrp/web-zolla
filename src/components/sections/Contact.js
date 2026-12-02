"use client";

import { useRef, useState } from "react";
import emailjs from "@emailjs/browser";
import Swal from "sweetalert2";
import { Bebas_Neue, Space_Grotesk } from "next/font/google";
import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";
import { MotionConfig, motion, useScroll, useSpring, useTransform } from "motion/react";

const display = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], display: "swap" });

const ORANGE = "#EE4D1B";
const DARK = "#0A0F1C";
const EASE = [0.16, 1, 0.3, 1];

const SOCIALS = [
  { platform: "Instagram", handle: "@zollahrp", href: "https://www.instagram.com/zollahrp", Icon: FaInstagram },
  { platform: "LinkedIn", handle: "Zolla Perdana Putra Harahap", href: "https://www.linkedin.com/in/zollahrp/", Icon: FaLinkedin },
  { platform: "GitHub", handle: "zollahrp", href: "https://github.com/zollahrp", Icon: FaGithub },
];

// gradasi "easing" untuk tepi kabut gelap (tanpa garis/banding)
const FEATHER_VH = 80;
const FEATHER_STOPS = [
  [0, 0], [0.12, 0.013], [0.24, 0.05], [0.36, 0.11], [0.48, 0.2], [0.6, 0.33],
  [0.7, 0.47], [0.8, 0.63], [0.9, 0.82], [1, 1],
];

function Words({ words, delay = 0, accentFrom = Infinity }) {
  return words.map((w, i) => (
    <span key={i} className="mr-[0.2em] inline-block overflow-hidden pb-1 align-bottom">
      <motion.span
        className="inline-block"
        style={{ color: i >= accentFrom ? ORANGE : undefined }}
        variants={{
          hide: { y: "105%", filter: "blur(10px)" },
          show: { y: "0%", filter: "blur(0px)", transition: { duration: 1.1, ease: EASE, delay: delay + i * 0.08 } },
        }}
      >
        {w}
      </motion.span>
    </span>
  ));
}

function SocialRow({ s, i }) {
  const { platform, handle, href, Icon } = s;
  return (
    <motion.li
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: EASE, delay: 0.1 + i * 0.08 }}
      className="border-b border-white/10"
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="group relative flex items-center justify-between gap-6 py-5 outline-none sm:py-6"
      >
        <span className="flex items-center gap-4">
          <span className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-white/70 transition-all duration-500 group-hover:-rotate-12 group-hover:border-transparent group-hover:bg-[#EE4D1B] group-hover:text-white">
            <Icon size={17} />
          </span>
          <span className="text-[12px] font-semibold uppercase tracking-[0.2em] text-white/45">{platform}</span>
        </span>
        <span className="flex min-w-0 items-center gap-3 text-right">
          <span className="truncate text-[17px] font-semibold text-white transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-x-2 sm:text-[22px]">
            {handle}
          </span>
          <span className="text-white/40 transition-all duration-500 group-hover:rotate-45 group-hover:text-[#EE4D1B]">↗</span>
        </span>
        <span
          aria-hidden
          className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
          style={{ background: ORANGE }}
        />
      </a>
    </motion.li>
  );
}

export default function Contact() {
  const form = useRef(null);
  const sectionRef = useRef(null);
  const [sending, setSending] = useState(false);

  const sendEmail = (e) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    emailjs
      .sendForm("service_lchzkiu", "template_8gv148h", form.current, process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY)
      .then(
        () => {
          form.current.reset();
          Swal.fire({
            icon: "success",
            title: "Berhasil!",
            text: "Auto-reply sudah dikirim ke email kamu. Terima kasih telah menghubungi Zolla",
            confirmButtonColor: ORANGE,
          });
        },
        (error) => {
          console.error(error?.text);
          Swal.fire({
            icon: "error",
            title: "Gagal mengirim!",
            text: "Maaf, terjadi kesalahan. Silakan coba lagi nanti.",
            confirmButtonColor: ORANGE,
          });
        }
      )
      .finally(() => setSending(false));
  };

  // terang (Blog) → gelap: kabut gelap merambat naik dari bawah, lalu hitam penuh
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "start start"] });
  const p = useSpring(scrollYProgress, { stiffness: 45, damping: 22, mass: 1 });
  const mask = useTransform(p, (v) => {
    const end = 140 - 80 * v;
    const start = end - FEATHER_VH;
    return `linear-gradient(to bottom, ${FEATHER_STOPS.map(([t, a]) => `rgba(0,0,0,${a}) ${(start + t * FEATHER_VH).toFixed(2)}vh`).join(", ")})`;
  });
  const glow = useTransform(p, [0.6, 1], [0, 0.18]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="contact"
        ref={sectionRef}
        aria-labelledby="contact-title"
        className={`${grotesk.className} relative bg-white pb-32 pt-28 sm:pb-40 sm:pt-36`}
      >
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 top-[-60vh]"
          style={{ background: DARK, maskImage: mask, WebkitMaskImage: mask }}
        >
          <motion.div
            className="absolute left-1/2 top-[60vh] h-[460px] w-[70%] -translate-x-1/2 -translate-y-1/3 rounded-full blur-[130px]"
            style={{ background: ORANGE, opacity: glow }}
          />
        </motion.div>

        <div className="relative mx-auto max-w-screen-xl px-5 sm:px-8 lg:px-16">
          <motion.p
            className="mb-5 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.3em]"
            style={{ color: ORANGE }}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "0px 0px -22% 0px" }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            <span className="h-px w-6" style={{ background: ORANGE }} />
            Kontak
          </motion.p>

          <motion.h2
            initial="hide"
            whileInView="show"
            viewport={{ once: true, margin: "0px 0px -22% 0px" }}
            id="contact-title"
            className={`${display.className} text-[clamp(3.4rem,10vw,9rem)] leading-[0.88] text-white`}
          >
            <Words words={["Punya", "ide?"]} />
            <br />
            <Words words={["Ayo", "kerja", "sama."]} delay={0.16} accentFrom={1} />
          </motion.h2>

          <div className="mt-12 grid grid-cols-1 gap-14 lg:mt-16 lg:grid-cols-2 lg:gap-20">
            {/* kiri: ajakan + form email */}
            <motion.div
              initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: EASE, delay: 0.2 }}
            >
              <p className="max-w-md text-[16px] leading-relaxed text-white/60 sm:text-[18px]">
                Memiliki ide, pertanyaan, atau kolaborasi? Saya terbuka untuk berdiskusi dan bekerja sama.
              </p>

              <form
                ref={form}
                onSubmit={sendEmail}
                className="group/form mt-8 flex flex-col gap-3 rounded-[28px] border border-white/15 bg-white/[0.04] p-2 transition-colors duration-300 focus-within:border-[#EE4D1B]/70 sm:flex-row sm:items-center sm:rounded-full"
              >
                <input
                  type="email"
                  name="email"
                  placeholder="Alamat email kamu"
                  required
                  className="min-w-0 flex-1 bg-transparent px-5 py-3 text-[15px] text-white outline-none placeholder:text-white/35"
                />
                <button
                  type="submit"
                  disabled={sending}
                  className="group/btn relative cursor-pointer overflow-hidden rounded-full px-7 py-3.5 text-[14px] font-bold text-white transition-[filter] duration-300 hover:brightness-110 disabled:cursor-wait disabled:opacity-70"
                  style={{ background: ORANGE }}
                >
                  <span
                    aria-hidden
                    className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/30 blur-sm transition-transform duration-700 group-hover/btn:translate-x-[420%]"
                  />
                  <span className="relative inline-flex items-center gap-2">
                    {sending ? "Mengirim…" : "Kirim"}
                    {!sending && <span className="transition-transform duration-300 group-hover/btn:rotate-45">↗</span>}
                  </span>
                </button>
              </form>
              <p className="mt-3 pl-5 text-[12px] text-white/35">Kamu akan langsung menerima balasan otomatis.</p>
            </motion.div>

            {/* kanan: media sosial */}
            <ul className="border-t border-white/10">
              {SOCIALS.map((s, i) => (
                <SocialRow key={s.platform} s={s} i={i} />
              ))}
            </ul>
          </div>

        </div>
      </section>
    </MotionConfig>
  );
}
