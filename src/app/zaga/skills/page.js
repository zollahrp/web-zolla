"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { FiCode, FiEdit2, FiTrash2 } from "react-icons/fi";
import AuthGuard from "@/lib/AuthGuard";
import { supabase } from "@/lib/supabaseClient";
import { ICONS, SkillIcon } from "@/lib/skillIcons";

const EMPTY = { name: "", icon: "", color: "#FFFFFF", row_index: 1, sort: "" };
const ROW_LABEL = { 1: "Baris 1 (bahasa & framework)", 2: "Baris 2 (tools & AI)", 3: "Baris 3 (soft skill)" };

export default function SkillsPage() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [missingTable, setMissingTable] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("skills").select("*").order("row_index").order("sort");
    setMissingTable(!!error);
    setItems(error ? [] : data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const row = {
      name: form.name.trim(),
      icon: form.icon.trim().toLowerCase(),
      color: form.color || "#FFFFFF",
      row_index: Number(form.row_index) || 1,
      sort: form.sort === "" ? (items.at(-1)?.sort ?? 0) + 1 : Number(form.sort),
    };
    const { error } = form.id
      ? await supabase.from("skills").update(row).eq("id", form.id)
      : await supabase.from("skills").insert(row);
    setSaving(false);
    if (error) return Swal.fire("Gagal", error.message, "error");
    setForm(EMPTY);
    load();
    Swal.fire({ icon: "success", title: "Tersimpan", timer: 1000, showConfirmButton: false });
  };

  const remove = async (item) => {
    const ok = await Swal.fire({
      title: `Hapus "${item.name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
    });
    if (!ok.isConfirmed) return;
    const { error } = await supabase.from("skills").delete().eq("id", item.id);
    if (error) return Swal.fire("Gagal", error.message, "error");
    load();
  };

  const rows = [1, 2, 3].map((r) => items.filter((s) => Number(s.row_index) === r));

  return (
    <AuthGuard>
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <FiCode className="text-[#FD853A]" size={22} />
          <h1 className="text-2xl font-bold text-[#263650]">Kelola Skills</h1>
        </div>

        {missingTable && (
          <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
            Tabel <code>skills</code> belum ada. Jalankan file <code>supabase/dinamis.sql</code> di Supabase → SQL Editor dulu.
            Sementara itu halaman depan memakai daftar skill bawaan.
          </p>
        )}

        {/* form tambah / edit */}
        <form onSubmit={save} className="grid gap-3 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-[1.4fr_1fr_auto_1.2fr_0.6fr_auto]">
          <input required value={form.name} onChange={set("name")} placeholder="Nama (mis. Docker)" className="input" />
          <div>
            <input
              value={form.icon}
              onChange={set("icon")}
              list="skill-icons"
              placeholder="Ikon (mis. docker)"
              className="input"
            />
            <datalist id="skill-icons">
              {Object.keys(ICONS).map((k) => (
                <option key={k} value={k} />
              ))}
            </datalist>
          </div>
          <input type="color" value={form.color} onChange={set("color")} title="Warna ikon saat di-hover" className="h-10 w-12 cursor-pointer rounded border" />
          <select value={form.row_index} onChange={set("row_index")} className="input">
            {[1, 2, 3].map((r) => (
              <option key={r} value={r}>
                {ROW_LABEL[r]}
              </option>
            ))}
          </select>
          <input type="number" value={form.sort} onChange={set("sort")} placeholder="Urutan" className="input" />
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="btn btn-primary whitespace-nowrap">
              {saving ? "Menyimpan…" : form.id ? "Update" : "Tambah"}
            </button>
            {form.id && (
              <button type="button" onClick={() => setForm(EMPTY)} className="btn btn-secondary">
                Batal
              </button>
            )}
          </div>
          <p className="text-xs text-gray-500 sm:col-span-6">
            Ikon: pilih dari daftar, atau tulis nama ikon dari{" "}
            <a href="https://simpleicons.org" target="_blank" rel="noopener noreferrer" className="text-[#e56e20] underline">
              simpleicons.org
            </a>{" "}
            (huruf kecil, tanpa spasi — mis. <code>docker</code>, <code>mongodb</code>, <code>vuedotjs</code>). Pratinjau:{" "}
            <span className="inline-grid h-6 w-6 place-items-center rounded-full bg-[#0A0F1C] align-middle" style={{ color: form.color }}>
              <SkillIcon icon={form.icon} size={14} />
            </span>
          </p>
        </form>

        {/* daftar per baris */}
        {loading ? (
          <p className="text-gray-500">Memuat…</p>
        ) : (
          rows.map((list, i) => (
            <div key={i} className="rounded-xl bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">{ROW_LABEL[i + 1]}</h2>
              {list.length === 0 ? (
                <p className="text-sm text-gray-400">Belum ada.</p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {list.map((s) => (
                    <li key={s.id} className="flex items-center gap-2 rounded-full border bg-gray-50 py-1.5 pl-1.5 pr-2 text-sm">
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0A0F1C]" style={{ color: s.color || "#fff" }}>
                        <SkillIcon icon={s.icon} size={14} />
                      </span>
                      <span className="font-medium">{s.name}</span>
                      <span className="text-xs text-gray-400">#{s.sort}</span>
                      <button
                        type="button"
                        onClick={() => setForm({ ...EMPTY, ...s, sort: s.sort ?? "", icon: s.icon || "" })}
                        className="ml-1 text-gray-500 hover:text-[#e56e20]"
                        aria-label={`Edit ${s.name}`}
                      >
                        <FiEdit2 size={14} />
                      </button>
                      <button type="button" onClick={() => remove(s)} className="text-gray-500 hover:text-red-500" aria-label={`Hapus ${s.name}`}>
                        <FiTrash2 size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))
        )}
      </div>
    </AuthGuard>
  );
}
