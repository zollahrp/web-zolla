import Home from "../components/sections/Home";
import Services from "../components/sections/Services";
import Skills from "../components/sections/Skills";
import Portfolio from "../components/sections/Portfolio";
import Achievement from "../components/sections/Achievement";
// import Contact from "../components/sections/Contact";
import CtaSection from "../components/sections/CtaSection";
// import BlogPreview from "../components/sections/BlogPreview";
import Experience from "../components/sections/Experience";
import LenisWrapper from "@/components/LenisWrapper";

export const metadata = {
  title: "Website Zolla Perdana Putra Harahap",
  description:
    "Website resmi Zolla yang berisi portofolio, pengalaman, blog seputar dunia lomba dan pengembangan diri serta kisah inspiratif dari seorang juara essay nasional.",
  keywords:
    "Zolla, Portofolio, Software Engineer, Lomba, Essay Juara, Developer Indonesia, IPB, Blog Lomba, Web Developer, Penulis, Blog, Zolla Perdana Putra Harahap",
  authors: [{ name: "Zolla Perdana Putra Harahap" }],
};

export default function LandingPage() {
  return (
    <>
      {/* <LenisWrapper /> */}
      <Home />
      <Experience />
      <Skills />
      <Portfolio />
      <Achievement />
      {/* <BlogPreview /> — disembunyikan sementara */}
      {/* <Contact /> — dihapus dari halaman */}
      <CtaSection />
    </>
  );
}
