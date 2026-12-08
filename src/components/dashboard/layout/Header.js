// src/components/dashboard/layout/Header.js
"use client";

import Link from "next/link";
import { FiMenu, FiExternalLink } from "react-icons/fi";
import LogoutButton from "@/components/ui/LogoutButton";

export default function Header({ onToggleSidebar }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-3 bg-white px-4 shadow sm:h-16 lg:px-6">
      <div className="flex min-w-0 items-center gap-3">
        {/* tombol menu: hanya di HP/tablet (di laptop sidebar selalu tampil) */}
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Buka menu"
          className="-ml-1 rounded p-2 text-xl text-gray-700 hover:bg-gray-100 hover:text-black lg:hidden"
        >
          <FiMenu />
        </button>
        <span className="truncate font-semibold text-gray-800">Zaga Dashboard</span>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <Link
          href="/"
          target="_blank"
          className="hidden items-center gap-1.5 rounded-md border px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 sm:flex"
        >
          Lihat website <FiExternalLink size={14} />
        </Link>
        {/* di HP tombol Keluar ada di dalam menu samping */}
        <span className="hidden sm:block">
          <LogoutButton />
        </span>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#FD853A] text-sm font-bold text-white">Z</span>
      </div>
    </header>
  );
}
