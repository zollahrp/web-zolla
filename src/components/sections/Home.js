"use client";
import { useState } from "react";
import Hero from "./Hero";
import Preloader from "./Preloader";
import Services from "./Services";
import ClientsMarquee from "./ClientsMarquee";
import { useLandingData } from "@/components/LandingData";
import { cvUrl } from "@/lib/cv";
import { useT } from "@/lib/i18n";

export default function Home() {
  const t = useT();
  const [showModal, setShowModal] = useState(false);
  // CV diunggah dari dashboard (Pengaturan); ?v= = waktu update supaya selalu versi terbaru
  const cv = cvUrl(useLandingData("cv")?.updatedAt);
  // intro hero diputar ulang (remount) tepat saat tirai preloader terangkat
  const [ready, setReady] = useState(false);

  return (
    <>
      <Preloader onDone={() => setReady(true)} />

      {/* === Hero Section === */}
      <Hero key={ready ? "ready" : "boot"} hold={!ready} onOpenCV={() => setShowModal(true)} />

      {/* === Marquee klien === */}
      <ClientsMarquee />

      <div className="relative w-full">
        {/* === Services Section === */}
        <Services />
      </div>

      {/* === Modal PDF CV === */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 sm:p-6" onClick={() => setShowModal(false)}>
          <div
            className="relative flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-4 py-2.5">
              <p className="truncate text-sm font-semibold text-neutral-800">Curriculum Vitae — Zolla Perdana</p>
              <div className="flex shrink-0 items-center gap-2">
                {/* iPhone/HP sering tidak bisa menampilkan PDF di dalam halaman → sediakan buka & unduh */}
                <a
                  href={cv}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-neutral-300 px-3 py-1 text-xs font-semibold text-neutral-700 hover:border-neutral-900"
                >
                  {t({ id: "Buka di tab baru", en: "Open in new tab" })} ↗
                </a>
                <a
                  href={cv}
                  download="CV_Zolla Perdana Putra Harahap.pdf"
                  className="rounded-full bg-[#EE4D1B] px-3 py-1 text-xs font-semibold text-white hover:brightness-110"
                >
                  {t({ id: "Unduh", en: "Download" })} ↓
                </a>
                <button
                  className="grid h-7 w-7 place-items-center rounded-full bg-neutral-900 text-white hover:bg-[#E5332A]"
                  onClick={() => setShowModal(false)}
                  aria-label={t({ id: "Tutup CV", en: "Close CV" })}
                >
                  ✕
                </button>
              </div>
            </div>
            <iframe src={cv} className="w-full flex-1" loading="lazy" title="Curriculum Vitae Zolla Perdana"></iframe>
          </div>
        </div>
      )}
    </>
  );
}
