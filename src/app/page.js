import LandingPage from "@/components/LandingPage";

export const metadata = {
  title: "Website Zolla Perdana Putra Harahap",
  description:
    "Website resmi Zolla yang berisi portofolio, pengalaman, blog seputar dunia lomba dan pengembangan diri serta kisah inspiratif dari seorang juara essay nasional.",
  keywords:
    "Zolla, Portofolio, Software Engineer, Lomba, Essay Juara, Developer Indonesia, IPB, Blog Lomba, Web Developer, Penulis, Blog, Zolla Perdana Putra Harahap",
  authors: [{ name: "Zolla Perdana Putra Harahap" }],
  alternates: { canonical: "/", languages: { id: "/", en: "/en" } },
};

// halaman dibuat ulang paling sering tiap 60 detik (data dashboard ikut terbarui)
export const revalidate = 60;

export default LandingPage;
