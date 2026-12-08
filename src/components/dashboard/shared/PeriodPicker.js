"use client";

import { useEffect, useState } from "react";

const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR + 2 - 2015 }, (_, i) => THIS_YEAR + 1 - i);

// "April 2025" → { m: 3, y: 2025 }
const parsePart = (str = "") => {
  const y = Number(str.match(/\d{4}/)?.[0]) || "";
  const m = MONTHS.findIndex((name) => str.toLowerCase().includes(name.toLowerCase().slice(0, 3)));
  return { m: m >= 0 ? m : "", y };
};

// "April 2025 - Sekarang" / "Januari 2025 - Mei 2025" / "April 2025" → bagian-bagian untuk pilihan
export const parsePeriod = (period = "") => {
  const [a = "", b = ""] = period.split(/\s+[-–—]\s+/);
  const start = parsePart(a);
  const current = /sekarang|present|now/i.test(b);
  const end = current || !b ? { m: "", y: "" } : parsePart(b);
  return { sm: start.m, sy: start.y, em: end.m, ey: end.y, current };
};

export const formatPeriod = ({ sm, sy, em, ey, current }) => {
  if (sm === "" || !sy) return "";
  const start = `${MONTHS[sm]} ${sy}`;
  if (current) return `${start} - Sekarang`;
  if (em === "" || !ey) return start;
  return `${start} - ${MONTHS[em]} ${ey}`;
};

const SELECT = "w-full rounded border bg-white p-2 text-base sm:text-sm";

/** Pilih periode dengan klik: bulan & tahun mulai, lalu bulan & tahun selesai atau "masih berlangsung". */
export default function PeriodPicker({ value, onChange, onIncomplete }) {
  // pilihan disimpan sendiri, supaya bulan yang dipilih sebelum tahunnya tidak ter-reset
  const [p, setP] = useState(() => parsePeriod(value));
  useEffect(() => {
    // isi dari luar (buka form Edit) → ikuti
    if (value !== formatPeriod(p)) setP(parsePeriod(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const set = (patch) => {
    const next = { ...p, ...patch };
    setP(next);
    onChange(formatPeriod(next));
    onIncomplete?.(!next.current && (next.em === "") !== !next.ey);
  };
  const num = (v) => (v === "" ? "" : Number(v));

  return (
    <fieldset className="space-y-3 rounded-lg border p-3">
      <legend className="px-1 text-sm font-medium text-gray-700">Periode</legend>

      <div>
        <span className="mb-1 block text-xs text-gray-500">Mulai</span>
        <div className="grid grid-cols-[1.4fr_1fr] gap-2">
          <select value={p.sm} onChange={(e) => set({ sm: num(e.target.value) })} required className={SELECT}>
            <option value="">Bulan</option>
            {MONTHS.map((m, i) => (
              <option key={m} value={i}>{m}</option>
            ))}
          </select>
          <select value={p.sy} onChange={(e) => set({ sy: num(e.target.value) })} required className={SELECT}>
            <option value="">Tahun</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <span className="mb-1 block text-xs text-gray-500">Selesai</span>
        <div className="grid grid-cols-[1.4fr_1fr] gap-2">
          <select
            value={p.current ? "" : p.em}
            disabled={p.current}
            onChange={(e) => set({ em: num(e.target.value) })}
            className={`${SELECT} disabled:bg-gray-100 disabled:text-gray-400`}
          >
            <option value="">{p.current ? "Sekarang" : "Bulan"}</option>
            {MONTHS.map((m, i) => (
              <option key={m} value={i}>{m}</option>
            ))}
          </select>
          <select
            value={p.current ? "" : p.ey}
            disabled={p.current}
            onChange={(e) => set({ ey: num(e.target.value) })}
            className={`${SELECT} disabled:bg-gray-100 disabled:text-gray-400`}
          >
            <option value="">{p.current ? "—" : "Tahun"}</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={p.current} onChange={(e) => set({ current: e.target.checked })} />
          Masih berlangsung (sampai sekarang)
        </label>
        {!p.current && (p.em === "") !== !p.ey ? (
          <p className="mt-1 text-xs text-amber-600">Lengkapi bulan &amp; tahun selesai, atau kosongkan keduanya.</p>
        ) : (
          <p className="mt-1 text-xs text-gray-400">Kosongkan &ldquo;Selesai&rdquo; kalau hanya satu bulan.</p>
        )}
      </div>

      {value && (
        <p className="rounded bg-orange-50 px-2 py-1 text-sm text-[#e56e20]">
          Tampil sebagai: <b>{value}</b>
        </p>
      )}
    </fieldset>
  );
}

