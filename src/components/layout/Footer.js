"use client";
import { useT } from "@/lib/i18n";
import { usePathname } from "next/navigation";

import { FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa";

const LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/zollahrp", Icon: FaInstagram },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/zollahrp/", Icon: FaLinkedin },
  { label: "GitHub", href: "https://github.com/zollahrp", Icon: FaGithub },
];

export default function Footer() {
  const t = useT();
  const pathname = usePathname() || "";
  // dashboard & halaman login punya tampilan sendiri — tanpa footer website
  if (pathname.startsWith("/zaga") || pathname.startsWith("/masuk")) return null;
  return (
    <footer className="bg-white px-5 text-neutral-900 sm:px-8 lg:px-16">
      <div className="mx-auto flex max-w-screen-xl flex-col items-center justify-between gap-5 border-t border-neutral-900/10 py-7 text-[12px] text-neutral-500 sm:flex-row">
        <p className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#EE4D1B]" />© {new Date().getFullYear()} Zolla Perdana Putra Harahap
        </p>

        <div className="flex items-center gap-2">
          {LINKS.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="grid h-9 w-9 place-items-center rounded-full border border-neutral-900/10 text-neutral-600 transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent hover:bg-[#EE4D1B] hover:text-white"
            >
              <Icon size={14} />
            </a>
          ))}
        </div>

        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="group flex items-center gap-2 font-semibold uppercase tracking-[0.2em] transition-colors duration-300 hover:text-neutral-900"
        >
          {t({ id: "Kembali ke atas", en: "Back to top" })}
          <span className="inline-block transition-transform duration-300 group-hover:-translate-y-1">↑</span>
        </a>
      </div>
    </footer>
  );
}
