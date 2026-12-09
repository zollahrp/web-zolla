import Home from "./sections/Home";
import Services from "./sections/Services";
import Skills from "./sections/Skills";
import Portfolio from "./sections/Portfolio";
import Achievement from "./sections/Achievement";
// import Contact from "./sections/Contact";
import CtaSection from "./sections/CtaSection";
// import BlogPreview from "./sections/BlogPreview";
import Experience from "./sections/Experience";
import ScrollRestorer from "@/components/ScrollRestorer";
import OffscreenPauser from "@/components/OffscreenPauser";
import { LandingDataProvider } from "@/components/LandingData";
import { getLandingData } from "@/lib/landingData";

// Data diambil di server (cache 60 detik) → halaman datang sudah berisi, tanpa menunggu 7 permintaan di browser
export default async function LandingPage() {
  const data = await getLandingData();
  return (
    <LandingDataProvider data={data}>
      <Home />
      <Experience />
      <Skills />
      <Portfolio />
      <Achievement />
      {/* <BlogPreview /> — disembunyikan sementara */}
      {/* <Contact /> — dihapus dari halaman */}
      <CtaSection />
      <ScrollRestorer />
      <OffscreenPauser />
    </LandingDataProvider>
  );
}
