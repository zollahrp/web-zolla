"use client";
import { usePathname } from "next/navigation"; // <--- Tambahin ini

import {
  Navbar as RootNavbar,
  NavBody,
  NavItems,
  MobileNav,
  NavbarLogo,
  NavbarButton,
  MobileNavHeader,
  MobileNavToggle,
  MobileNavMenu,
} from "@/components/ui/resizable-navbar";

import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { localeOf, switchLocalePath } from "@/lib/i18n";

const isLanding = (path) => path === "/" || path === "/en";

/** Tombol ganti bahasa: ID / EN — pindah ke halaman yang sama di bahasa lain */
function LangSwitch({ pathname, hash, className = "" }) {
  const locale = localeOf(pathname);
  return (
    <div
      className={`flex items-center rounded-full bg-neutral-900/5 p-0.5 text-[12px] font-semibold ring-1 ring-neutral-900/10 ${className}`}
      role="group"
      aria-label="Language / Bahasa"
    >
      {["id", "en"].map((l) => (
        <Link
          key={l}
          href={`${switchLocalePath(pathname, l)}${hash || ""}`}
          hrefLang={l}
          aria-current={locale === l ? "true" : undefined}
          className={`rounded-full px-2.5 py-1 uppercase transition-colors duration-300 ${
            locale === l ? "bg-neutral-900 text-white" : "text-neutral-500 hover:text-neutral-900"
          }`}
        >
          {l}
        </Link>
      ))}
    </div>
  );
}

const navLinks = [
  { name: "Home", href: "home" },
  { name: "Services", href: "service" },
  { name: "Experience", href: "experience" },
  { name: "Skills", href: "skills" },
  { name: "Portfolio", href: "portfolio" },
  { name: "Achievement", href: "achievement" },
  { name: "Contact", href: "contact" },
  // { name: "Blogs", href: "blogs" },
];

export default function Navbar() {
  const pathname = usePathname(); // <--- Tambahin ini
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("#home");
  // di landing page, navbar disembunyikan selama masih di paling atas
  const [hidden, setHidden] = useState(isLanding(pathname));
  const menuOpenRef = useRef(false);
  menuOpenRef.current = isMobileMenuOpen;

  // Tersembunyi di paling atas; begitu mulai scroll: sembunyi saat scroll ke bawah,
  // muncul lagi saat scroll ke atas atau saat berhenti scroll
  useEffect(() => {
    // hanya saat benar-benar di paling atas landing page
    const inHero = () => isLanding(pathname) && window.scrollY < 40;
    let lastY = window.scrollY;
    let idle = null;
    const onScroll = () => {
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      clearTimeout(idle);
      if (menuOpenRef.current) return setHidden(false);
      if (inHero()) return setHidden(true);
      idle = setTimeout(() => setHidden(inHero()), 350);
      if (dy > 4) setHidden(true);
      else if (dy < -2) setHidden(false);
    };
    setHidden(inHero());
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      clearTimeout(idle);
    };
  }, [pathname]);

  const handleScroll = (id) => {
    if (typeof window === "undefined") return;

    const isHomePage = isLanding(window.location.pathname);

    // Kalau bukan di landing page, langsung redirect ke landing + id
    if (!isHomePage) {
      window.location.href = `${localeOf(window.location.pathname) === "en" ? "/en" : "/"}#${id}`;
      return;
    }

    const target = document.getElementById(id);
    if (!target) return; // Hindari error offsetTop

    const yOffset = -window.innerHeight / 12;
    const targetPosition =
      target.getBoundingClientRect().top + window.pageYOffset + yOffset;

    const startY = window.scrollY;
    const distance = targetPosition - startY;
    const duration = 700;
    let startTime = null;

    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      const ease = easeInOutCubic(progress);
      window.scrollTo(0, startY + distance * ease);

      if (timeElapsed < duration) {
        requestAnimationFrame(animate);
      } else {
        setActiveHash(`#${id}`);
      }
    };

    requestAnimationFrame(animate);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    const isLandingPage = isLanding(window.location.pathname);

    // Kalau bukan landing page, reset activeHash & stop scroll spy
    if (!isLandingPage) {
      setActiveHash(null);
      return;
    }

    const handleScrollSpy = () => {
      const offsets = navLinks
        .map((link) => {
          const el = document.getElementById(link.href);
          if (el) {
            return {
              id: link.href,
              offsetTop: el.offsetTop,
              height: el.offsetHeight,
            };
          }
          return null;
        })
        .filter(Boolean);

      if (offsets.length === 0) return;

      const scrollY = window.scrollY + 120;

      const lastSection = offsets[offsets.length - 1];
      const endOfLastSection = lastSection.offsetTop + lastSection.height;

      if (scrollY > endOfLastSection) {
        setActiveHash(null);
        return;
      }

      const current = offsets
        .reverse()
        .find((section) => scrollY >= section.offsetTop);

      if (current) {
        setActiveHash(`#${current.id}`);
      } else {
        setActiveHash(null);
      }
    };

    window.addEventListener("scroll", handleScrollSpy);
    return () => window.removeEventListener("scroll", handleScrollSpy);
  }, [pathname]);

  // Kalau lagi di halaman dashboard, jangan render navbar
  if (pathname.startsWith("/zaga")) return null;

  return (
    <motion.div
      className="fixed inset-x-0 top-0 z-50 w-full"
      initial={false}
      animate={{
        y: hidden ? "-140%" : "0%",
        opacity: hidden ? 0 : 1,
        filter: hidden ? "blur(6px)" : "blur(0px)",
      }}
      transition={
        hidden
          ? { duration: 0.9, ease: [0.45, 0, 0.2, 1] }
          : { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
      }
      style={{ willChange: "transform, opacity, filter" }}
    >
      <RootNavbar className="relative top-0 w-full">
        {/* Desktop Navigation */}
        <NavBody>
          <NavbarLogo />
          <NavItems
            items={navLinks.map((link) => ({
              name: link.name,
              link: `#${link.href}`,
              onClick: () => handleScroll(link.href),
              active: activeHash === `#${link.href}`,
            }))}
          />
          <div className="relative z-20 flex items-center gap-3">
            <LangSwitch pathname={pathname} hash={activeHash} />
            {/* Tombol Blogs disembunyikan sementara — hapus komentar ini untuk menampilkan lagi
            <NavbarButton
              variant="dark"
              onClick={() => handleScroll("blogs")}
              className="rounded-full px-5 py-2.5 text-[13px] font-medium ring-1 ring-white/25"
            >
              Blogs <span aria-hidden="true" className="ml-1">↗</span>
            </NavbarButton> */}
          </div>
        </NavBody>

        {/* Mobile Navigation */}
        <MobileNav>
          <MobileNavHeader>
            <NavbarLogo />
            <MobileNavToggle
              isOpen={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            />
          </MobileNavHeader>

          <MobileNavMenu
            isOpen={isMobileMenuOpen}
            onClose={() => setIsMobileMenuOpen(false)}
          >
            {navLinks.map((item, idx) => (
              <a
                key={`mobile-link-${idx}`}
                onClick={() => {
                  handleScroll(item.href);
                  setIsMobileMenuOpen(false);
                }}
                className={`relative text-neutral-600 dark:text-neutral-300 ${
                  activeHash === `#${item.href}`
                    ? "font-semibold text-neutral-950"
                    : ""
                }`}
              >
                <span className="block">{item.name}</span>
              </a>
            ))}
            <div className="flex w-full flex-col gap-4">
              <div className="flex items-center gap-4">
                <LangSwitch pathname={pathname} hash={activeHash} />
                {/* Tombol Blogs disembunyikan sementara
                <NavbarButton
                  variant="primary"
                  onClick={() => handleScroll("blogs")}
                  className={
                    activeHash === "#blogs" ? "ring-2 ring-[#FD853A]" : ""
                  }
                >
                  Blogs
                </NavbarButton> */}
              </div>
            </div>
          </MobileNavMenu>
        </MobileNav>
      </RootNavbar>
    </motion.div>
  );
}
