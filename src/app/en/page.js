// Versi bahasa Inggris dari halaman utama — isi sama, teks mengikuti alamat "/en".
import LandingPage from "@/components/LandingPage";

export const metadata = {
  title: "Zolla Perdana Putra Harahap — Software Engineer & AI Developer",
  description:
    "Portfolio of Zolla Perdana Putra Harahap: software engineer (web & mobile), AI developer, UI/UX designer, and national-level essay competition winner.",
  keywords:
    "Zolla, Portfolio, Software Engineer, AI Developer, Web Developer, Mobile Developer, UI/UX, IPB University, Indonesia, Zolla Perdana Putra Harahap",
  authors: [{ name: "Zolla Perdana Putra Harahap" }],
  alternates: { canonical: "/en", languages: { id: "/", en: "/en" } },
};

// halaman dibuat ulang paling sering tiap 60 detik (data dashboard ikut terbarui)
export const revalidate = 60;

export default LandingPage;
