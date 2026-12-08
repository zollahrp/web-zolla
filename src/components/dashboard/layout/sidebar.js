"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import {
  FiHome,
  FiSettings,
  FiAward,
  FiBriefcase,
  FiStar,
  FiBookOpen,
  FiCode,
  FiX,
  FiUsers,
  FiExternalLink,
  FiLogOut,
} from "react-icons/fi";
import { supabase } from "@/lib/supabaseClient";

const navItems = [
  {
    title: "Utama",
    links: [{ name: "Dashboard", href: "/zaga", Icon: FiHome }],
  },
  {
    title: "Kelola Website",
    links: [
      { name: "Experience", href: "/zaga/experience", Icon: FiBriefcase },
      { name: "Portfolio", href: "/zaga/portfolio", Icon: FiStar },
      { name: "Achievement", href: "/zaga/achievement", Icon: FiAward },
      { name: "Blog", href: "/zaga/blogs", Icon: FiBookOpen },
      { name: "Skills", href: "/zaga/skills", Icon: FiCode },
      { name: "Kerja & Kolaborasi", href: "/zaga/clients", Icon: FiUsers },
    ],
  },
  {
    title: "Lainnya",
    links: [{ name: "Pengaturan", href: "/zaga/settings", Icon: FiSettings }],
  },
];

export default function Sidebar({ open = false, onClose }) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    await supabase.auth.signOut();
    try {
      localStorage.removeItem("token");
    } catch {}
    router.push("/masuk");
  };

  return (
    <>
      {/* latar gelap di HP saat menu terbuka */}
      <div
        aria-hidden
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* HP: laci geser dari kiri · Laptop: menempel di kiri */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[17rem] max-w-[85vw] shrink-0 flex-col border-r border-gray-200 bg-white transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:w-64 lg:translate-x-0 ${
          open ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-14 items-center justify-between gap-2 border-b border-gray-100 px-5 sm:h-16">
          <Link href="/zaga" className="flex items-center gap-2.5">
            <Image src="/img/logo_zh.jpeg" alt="Logo Zolla" width={32} height={32} className="rounded-lg" />
            <span className="leading-tight">
              <span className="block text-[15px] font-bold text-gray-900">Zaga</span>
              <span className="block text-[11px] text-gray-400">Dashboard Zolla</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Navigasi */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {navItems.map((section) => (
            <div key={section.title}>
              <h4 className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                {section.title}
              </h4>
              <ul className="space-y-1">
                {section.links.map(({ name, href, Icon }) => {
                  const isActive = href === "/zaga" ? pathname === href : pathname.startsWith(href);
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={onClose}
                        aria-current={isActive ? "page" : undefined}
                        className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] transition ${
                          isActive
                            ? "bg-[#FD853A]/10 font-semibold text-[#e56e20]"
                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                        }`}
                      >
                        {isActive && <span className="absolute inset-y-2 left-0 w-1 rounded-r bg-[#FD853A]" />}
                        <Icon size={18} className="shrink-0" />
                        {name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* bawah: lihat website & keluar */}
        <div className="space-y-1 border-t border-gray-100 p-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] text-gray-600 hover:bg-gray-100 hover:text-gray-900"
          >
            <FiExternalLink size={18} /> Lihat website
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] text-red-500 hover:bg-red-50"
          >
            <FiLogOut size={18} /> Keluar
          </button>
        </div>
      </aside>
    </>
  );
}
