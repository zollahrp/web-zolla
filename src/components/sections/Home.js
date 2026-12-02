"use client";
import { useState } from "react";
import Hero from "./Hero";
import Preloader from "./Preloader";
import Services from "./Services";
import ClientsMarquee from "./ClientsMarquee";

export default function Home() {
  const [showModal, setShowModal] = useState(false);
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
        <div className="fixed inset-0 bg-black/60 flex justify-center items-center z-[100]">
          <div className="bg-white w-[90%] h-[90%] relative rounded-xl overflow-hidden shadow-xl">
            <button
              className="absolute top-4 right-4 bg-[#E5332A] text-white px-3 py-1 rounded-full z-10 hover:brightness-110"
              onClick={() => setShowModal(false)}
              aria-label="Tutup CV"
            >
              ✕
            </button>
            <iframe
              src="https://rcljtsnaqwlqnbwknsdm.supabase.co/storage/v1/object/public/cv-files/CV_Zolla%20Perdana%20Putra%20Harahap.pdf"
              className="w-full h-full"
              loading="lazy"
              title="Curriculum Vitae Zolla Perdana"
            ></iframe>
          </div>
        </div>
      )}
    </>
  );
}
