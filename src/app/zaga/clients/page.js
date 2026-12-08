"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Dropzone from "react-dropzone";
import Swal from "sweetalert2";
import { FiArrowLeft, FiArrowRight, FiEdit2, FiImage, FiPlus, FiTrash2, FiUsers, FiX } from "react-icons/fi";
import AuthGuard from "@/lib/AuthGuard";
import { supabase } from "@/lib/supabaseClient";
import { toWebp } from "@/lib/toWebp";
import ImageInfo from "@/components/dashboard/shared/ImageInfo";
import UploadProgress from "@/components/dashboard/shared/UploadProgress";

const BUCKET = "project-images"; // bucket publik yang sudah ada; logo disimpan di folder clients/
const EMPTY = { id: null, name: "", logo: "" };

// warna inisial sama seperti di website
const PALETTE = ["#F59E0B", "#1E3A8A", "#DB2777", "#92400E", "#0EA5E9", "#7C3AED", "#0F766E", "#16A34A", "#EE4D1B"];
const colorOf = (name = "") => PALETTE[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length];

export default function ClientsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [missingTable, setMissingTable] = useState(false);
  const [form, setForm] = useState(null); // null = popup tertutup

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("clients").select("*").order("sort").order("id");
    setMissingTable(!!error);
    setItems(error ? [] : data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (c) => {
    const ok = await Swal.fire({
      title: `Hapus "${c.name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
    });
    if (!ok.isConfirmed) return;
    const { error } = await supabase.from("clients").delete().eq("id", c.id);
    if (error) return Swal.fire("Gagal", error.message, "error");
    load();
  };

  // tukar urutan dengan tetangga (kiri/kanan)
  const move = async (idx, dir) => {
    const a = items[idx];
    const b = items[idx + dir];
    if (!a || !b) return;
    const next = [...items];
    next[idx] = b;
    next[idx + dir] = a;
    setItems(next);
    await Promise.all(next.map((c, i) => supabase.from("clients").update({ sort: i + 1 }).eq("id", c.id)));
    load();
  };

  const withLogo = items.filter((c) => c.logo).length;

  return (
    <AuthGuard>
      <div className="space-y-6">
        {/* kepala halaman */}
        <div className="overflow-hidden rounded-2xl bg-[#0A0F1C] text-white shadow-sm">
          <div className="flex flex-col gap-6 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#FD853A]">
                <FiUsers /> Kelola website
              </p>
              <h1 className="text-2xl font-bold sm:text-3xl">Kerja & Kolaborasi</h1>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                Logo yang berjalan di bawah hero (&ldquo;Pernah bekerja & berkolaborasi dengan&rdquo;). Jumlahnya otomatis jadi angka
                &ldquo;N+ tempat kerja & kolaborasi&rdquo; di CTA.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <Stat label="Total" value={items.length} />
              <Stat label="Ada logo" value={withLogo} accent />
              <Stat label="Tanpa logo" value={items.length - withLogo} />
            </div>
          </div>

          {/* pratinjau barisan logo seperti di website */}
          {items.length > 0 && (
            <div className="border-t border-white/10 bg-[#EEEEEE] px-4 py-4 sm:px-8">
              <p className="mb-3 text-center text-[10px] font-semibold uppercase tracking-[0.25em] text-neutral-500">
                <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[#EE4D1B] align-middle" />
                Pratinjau di website
              </p>
              <div className="flex gap-6 overflow-x-auto pb-1 [scrollbar-width:thin]">
                {items.map((c) => (
                  <span key={c.id} className="flex shrink-0 items-center gap-2" title={c.name}>
                    {c.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.logo} alt={c.name} className="h-8 w-24 object-contain" />
                    ) : (
                      <>
                        <Initial name={c.name} size="h-7 w-7 text-[12px]" />
                        <span className="whitespace-nowrap text-sm font-bold text-neutral-800">{c.name}</span>
                      </>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {missingTable && (
          <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
            Tabel <code>clients</code> belum ada. Jalankan bagian <b>8</b> di <code>supabase/dinamis.sql</code> lewat Supabase → SQL
            Editor dulu. Sementara itu website memakai daftar bawaan.
          </p>
        )}

        {/* grid logo */}
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="aspect-[4/3] animate-pulse rounded-xl bg-gray-200" />
            ))}
          </div>
        ) : (
          !missingTable && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {items.map((c, i) => (
                <LogoCard
                  key={c.id}
                  c={c}
                  index={i}
                  last={i === items.length - 1}
                  onEdit={() => setForm({ id: c.id, name: c.name, logo: c.logo || "" })}
                  onDelete={() => remove(c)}
                  onMove={(d) => move(i, d)}
                />
              ))}
              <button
                type="button"
                onClick={() => setForm(EMPTY)}
                className="group flex min-h-[160px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed md:aspect-[4/3] md:min-h-0 border-gray-300 text-gray-500 transition hover:border-[#FD853A] hover:bg-orange-50 hover:text-[#e56e20]"
              >
                <span className="grid h-11 w-11 place-items-center rounded-full bg-gray-100 transition group-hover:bg-[#FD853A] group-hover:text-white">
                  <FiPlus size={20} />
                </span>
                <span className="text-sm font-semibold">Tambah</span>
              </button>
            </div>
          )
        )}

        {form && <ClientModal initial={form} items={items} onClose={() => setForm(null)} onSaved={load} />}
      </div>
    </AuthGuard>
  );
}

function Stat({ label, value, accent }) {
  return (
    <div className="min-w-[84px] rounded-xl bg-white/5 px-4 py-3 ring-1 ring-white/10">
      <p className={`text-2xl font-bold tabular-nums ${accent ? "text-[#FD853A]" : "text-white"}`}>{value}</p>
      <p className="text-[11px] text-white/50">{label}</p>
    </div>
  );
}

function Initial({ name, size = "h-14 w-14 text-xl" }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full font-bold text-white shadow-[inset_0_-6px_12px_rgba(0,0,0,0.18)] ${size}`}
      style={{ background: colorOf(name) }}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

/* Satu kartu: logo besar + nama kecil; aksi muncul saat hover (selalu tampil di HP) */
function LogoCard({ c, index, last, onEdit, onDelete, onMove }) {
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl md:aspect-[4/3] bg-white shadow-sm ring-1 ring-gray-200 transition hover:shadow-md hover:ring-[#FD853A]/50">
      <span className="absolute left-2.5 top-2 text-[11px] font-semibold tabular-nums text-gray-300">{String(index + 1).padStart(2, "0")}</span>
      {!c.logo && (
        <span className="absolute right-2 top-2 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700">tanpa logo</span>
      )}

      <button type="button" onClick={onEdit} className="grid min-h-[96px] flex-1 place-items-center px-5 pt-7" aria-label={`Edit ${c.name}`}>
        {c.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={c.logo} alt={c.name} className="max-h-16 w-full object-contain transition duration-300 group-hover:scale-105" />
        ) : (
          <Initial name={c.name} />
        )}
      </button>
      <div className="px-3 pb-3 text-center">
        <p className="truncate text-[13px] font-semibold text-gray-700">{c.name}</p>
        {/* ukuran logo, mis. "512×180px · 9 KB · WEBP" */}
        {c.logo ? <ImageInfo src={c.logo} /> : <p className="mt-1 text-xs text-gray-300">—</p>}
      </div>

      {/* aksi */}
      <div className="flex items-center justify-between gap-1 border-t border-gray-100 bg-white/95 px-2 py-1.5 backdrop-blur transition md:absolute md:inset-x-0 md:bottom-0 md:translate-y-full md:group-hover:translate-y-0 md:group-focus-within:translate-y-0">
        <div className="flex">
          <IconBtn label="Geser ke kiri" onClick={() => onMove(-1)} disabled={index === 0}>
            <FiArrowLeft />
          </IconBtn>
          <IconBtn label="Geser ke kanan" onClick={() => onMove(1)} disabled={last}>
            <FiArrowRight />
          </IconBtn>
        </div>
        <div className="flex">
          <IconBtn label="Edit" onClick={onEdit} className="text-blue-600 hover:bg-blue-50">
            <FiEdit2 />
          </IconBtn>
          <IconBtn label="Hapus" onClick={onDelete} className="text-red-500 hover:bg-red-50">
            <FiTrash2 />
          </IconBtn>
        </div>
      </div>
    </div>
  );
}

function IconBtn({ label, onClick, disabled, className = "text-gray-500 hover:bg-gray-100", children }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label} className={`rounded-md p-1.5 disabled:opacity-25 ${className}`}>
      {children}
    </button>
  );
}

/* Popup tambah / edit */
function ClientModal({ initial, items, onClose, onSaved }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(null); // { stage, file, result }
  const [originalSize, setOriginalSize] = useState(null);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // pilih logo → ubah ke WebP → upload
  const handleDrop = async (files) => {
    const original = files[0];
    if (!original) return;
    setOriginalSize(original.size);
    setProgress({ stage: "convert", file: original, result: null });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const file = await toWebp(original, { maxSize: 512 });
    setProgress({ stage: "upload", file: original, result: file });

    const path = `clients/${Date.now()}.${file.name.split(".").pop()}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type });
    setProgress(null);
    if (error) return Swal.fire("Upload gagal", error.message, "error");
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    setForm((f) => ({ ...f, logo: data.publicUrl }));
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    const row = { name: form.name.trim(), logo: form.logo || null };
    const { error } = form.id
      ? await supabase.from("clients").update(row).eq("id", form.id)
      : await supabase.from("clients").insert({ ...row, sort: (items.at(-1)?.sort ?? 0) + 1 });
    setSaving(false);
    if (error) return Swal.fire("Gagal", error.message, "error");
    onSaved();
    onClose();
    Swal.fire({ icon: "success", title: "Tersimpan", timer: 1000, showConfirmButton: false });
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-center overflow-y-auto bg-black/50 px-4 py-6" onClick={onClose}>
      <form
        onSubmit={save}
        onClick={(e) => e.stopPropagation()}
        className="my-auto w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-lg"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">{form.id ? "Edit" : "Tambah"} tempat kerja / kolaborasi</h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
            <FiX size={20} />
          </button>
        </div>

        <Dropzone onDrop={handleDrop} accept={{ "image/*": [] }} multiple={false} disabled={!!progress}>
          {({ getRootProps, getInputProps, isDragActive }) => (
            <div
              {...getRootProps()}
              className={`grid min-h-[170px] cursor-pointer place-items-center rounded-xl border-2 border-dashed p-4 text-center text-sm transition ${
                isDragActive ? "border-[#FD853A] bg-orange-50" : "border-gray-200 bg-gray-50 hover:border-gray-300"
              }`}
            >
              <input {...getInputProps()} />
              {progress ? (
                <UploadProgress {...progress} />
              ) : form.logo ? (
                <div className="w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={form.logo} alt="logo" className="mx-auto h-20 w-full object-contain" />
                  <ImageInfo src={form.logo} originalSize={originalSize} />
                  <span className="mt-1 block text-xs text-gray-400">klik atau tarik file untuk mengganti</span>
                </div>
              ) : (
                <span className="text-gray-500">
                  <span className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-full bg-white text-gray-400 shadow-sm">
                    <FiImage size={20} />
                  </span>
                  Upload logo — drag & drop atau klik
                  <span className="mt-1 block text-xs text-gray-400">
                    Paling bagus: logo horizontal 3:1–4:1 (mis. 512×150), latar transparan (PNG/SVG), dipotong rapat tanpa ruang kosong
                  </span>
                  <span className="mt-0.5 block text-xs text-gray-400">
                    Logo bulat/kotak juga boleh — tampil dengan nama di sampingnya · otomatis jadi WebP maks. 512px
                  </span>
                </span>
              )}
            </div>
          )}
        </Dropzone>
        {form.logo && !progress && (
          <button type="button" onClick={() => setForm((f) => ({ ...f, logo: "" }))} className="-mt-2 text-xs text-red-500 hover:underline">
            Hapus logo
          </button>
        )}

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-gray-700">Nama</span>
          <input
            required
            autoFocus
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="mis. MNC Group"
            className="input"
          />
          <span className="mt-1 block text-xs text-gray-400">Tanpa logo, website menampilkan nama + lingkaran inisial.</span>
        </label>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Batal
          </button>
          <button type="submit" disabled={saving || !!progress} className="btn btn-primary disabled:opacity-60">
            {saving ? "Menyimpan…" : form.id ? "Update" : "Tambah"}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
