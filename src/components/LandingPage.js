import Home from "./sections/Home";
import Services from "./sections/Services";
import Skills from "./sections/Skills";
import Portfolio from "./sections/Portfolio";
import Achievement from "./sections/Achievement";
// import Contact from "./sections/Contact";
import CtaSection from "./sections/CtaSection";
// import BlogPreview from "./sections/BlogPreview";
import Experience from "./sections/Experience";
import LenisWrapper from "@/components/LenisWrapper";
import ScrollRestorer from "@/components/ScrollRestorer";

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
      <ScrollRestorer />
    </>
  );
}
