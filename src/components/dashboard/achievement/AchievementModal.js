"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Dropzone from "react-dropzone";
import { FiX } from "react-icons/fi";
import Swal from "sweetalert2";
import EnglishFields from "@/components/dashboard/shared/EnglishFields";

import { supabase } from "@/lib/supabaseClient";
import { toWebp } from "@/lib/toWebp";
import ImageInfo from "@/components/dashboard/shared/ImageInfo";
import UploadProgress from "@/components/dashboard/shared/UploadProgress";


const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR + 2 - 2015 }, (_, i) => THIS_YEAR + 1 - i);

// "Apr 2025" / "April 2025" → { m: 3, y: 2025 }
const parseMonthYear = (str = "") => {
  const y = Number(str.match(/\d{4}/)?.[0]) || "";
  const m = MONTHS.findIndex((name) => str.toLowerCase().includes(name.toLowerCase().slice(0, 3)));
  return { m: m >= 0 ? m : "", y };
};

/** Tanggal pencapaian: pilih bulan & tahun dengan klik → disimpan sebagai "April 2025". */
function MonthYearPicker({ value, onChange }) {
  const [p, setP] = useState(() => parseMonthYear(value));
  useEffect(() => {
    const cur = p.m !== "" && p.y ? `${MONTHS[p.m]} ${p.y}` : "";
    if (value !== cur && value) setP(parseMonthYear(value)); // isi dari luar (form Edit)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const set = (patch) => {
    const next = { ...p, ...patch };
    setP(next);
    onChange(next.m !== "" && next.y ? `${MONTHS[next.m]} ${next.y}` : "");
  };
  const cls = "input w-full bg-white";
  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-gray-700">Tanggal</span>
      <div className="grid grid-cols-[1.4fr_1fr] gap-2">
        <select value={p.m} onChange={(e) => set({ m: e.target.value === "" ? "" : Number(e.target.value) })} required className={cls}>
          <option value="">Bulan</option>
          {MONTHS.map((m, i) => (
            <option key={m} value={i}>{m}</option>
          ))}
        </select>
        <select value={p.y} onChange={(e) => set({ y: e.target.value === "" ? "" : Number(e.target.value) })} required className={cls}>
          <option value="">Tahun</option>
          {YEARS.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default function AchievementModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}) {
  const [form, setForm] = useState({
    type: "kompetisi",
    title: "",
    event: "",
    date: "",
    logo: "",
    photo: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData) setForm(initialData);
    else
      setForm({ type: "kompetisi", title: "", event: "", date: "", logo: "", photo: "" });
  }, [initialData, isOpen]);

  const [uploading, setUploading] = useState(""); // "logo" | "photo" | ""
  const [progress, setProgress] = useState({ stage: "", file: null, result: null });
  const [originalSize, setOriginalSize] = useState({}); // ukuran file asli sebelum jadi WebP

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // field: "logo" (logo penyelenggara) atau "photo" (foto hari-H / saat juara)
  const handleDrop = async (acceptedFiles, field = "logo") => {
    const original = acceptedFiles[0];
    if (!original) return;
    setUploading(field);
    setProgress({ stage: "convert", file: original, result: null });
    setOriginalSize((prev) => ({ ...prev, [field]: original.size }));
    // beri waktu layar menggambar animasi loading sebelum konversi (yang cukup berat) dimulai
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // logo cukup kecil; foto dokumentasi tampil besar
    const file = await toWebp(original, { maxSize: field === "logo" ? 512 : 1920 });
    setProgress({ stage: "upload", file: original, result: file });
    const fileExt = file.name.split(".").pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from("achievement-images")
      .upload(filePath, file, { contentType: file.type });
    setUploading("");

    if (uploadError) {
      console.error("Upload gagal:", uploadError.message);
      Swal.fire("Upload gagal", uploadError.message || "Coba lagi.", "error");
      return;
    }

    const { data } = supabase.storage
      .from("achievement-images")
      .getPublicUrl(filePath);

    setForm((prev) => ({ ...prev, [field]: data.publicUrl }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const method = initialData ? "PUT" : "POST";

      const res = await fetch("/api/achievements", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await res.json();
      if (!res.ok) {
        Swal.fire("Gagal", result.error || "Terjadi kesalahan", "error");
        return;
      }

      // kolom yang belum dibuat di database dilewati diam-diam oleh API → beri tahu di sini
      const LABEL = { photo: "foto dokumentasi", title_en: "judul (English)", event_en: "event (English)" };
      const skipped = Object.keys(LABEL).filter((k) => form[k] && result && result[k] === undefined);

      onSubmit(result); // supaya update state di table
      onClose(); // tutup modal

      if (skipped.length) {
        Swal.fire({
          icon: "warning",
          title: "Sebagian belum tersimpan",
          html: `Data utama tersimpan, tapi <b>${skipped.map((k) => LABEL[k]).join(", ")}</b> belum bisa disimpan karena kolomnya belum ada di database.<br/><br/>Jalankan <code>supabase/dinamis.sql</code> di Supabase → SQL Editor, lalu edit & simpan lagi.`,
        });
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Terjadi kesalahan", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-50 flex justify-center overflow-y-auto px-4 py-6">
      <div className="my-auto bg-white rounded-xl p-6 w-full max-w-lg shadow-lg space-y-4">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-bold">
            {initialData ? "Edit" : "Tambah"} Pencapaian
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-red-500"
          >
            <FiX size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            className="input w-full"
          >
            <option value="kompetisi">Kompetisi</option>
            <option value="organisasi">Organisasi</option>
          </select>

          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            placeholder="Judul"
            className="input w-full"
          />
          <input
            name="event"
            value={form.event}
            onChange={handleChange}
            required
            placeholder="Event"
            className="input w-full"
          />
          <EnglishFields filled={!!(form.title_en || form.event_en)}>
            <input
              name="title_en"
              value={form.title_en || ""}
              onChange={handleChange}
              placeholder="Title (English) — mis. 1st Place National Essay Competition"
              className="input w-full bg-white"
            />
            <input
              name="event_en"
              value={form.event_en || ""}
              onChange={handleChange}
              placeholder="Event (English)"
              className="input w-full bg-white"
            />
          </EnglishFields>
          <MonthYearPicker
            value={form.date || ""}
            onChange={(date) => setForm((prev) => ({ ...prev, date }))}
          />

          <Dropzone onDrop={(files) => handleDrop(files, "logo")} accept={{ "image/*": [] }} disabled={!!uploading}>
            {({ getRootProps, getInputProps }) => (
              <div
                {...getRootProps()}
                className="border border-dashed p-3 text-sm text-center text-gray-500 cursor-pointer rounded hover:bg-gray-50"
              >
                <input {...getInputProps()} />
                {uploading === "logo" ? (
                  <UploadProgress {...progress} />
                ) : form.logo ? (
                  <>
                    <img
                      src={form.logo}
                      alt="preview"
                      className="w-16 h-16 object-cover mx-auto rounded-full"
                    />
                    <ImageInfo src={form.logo} originalSize={originalSize.logo} />
                  </>
                ) : (
                  <p>Logo penyelenggara — drag & drop atau klik
                    <span className="mt-0.5 block text-xs text-gray-400">Tampil di website kalau belum ada foto dokumentasi</span>
                    <span className="mt-0.5 block text-xs text-gray-400">Disarankan persegi · otomatis jadi WebP maks. 512px</span>
                  </p>
                )}
              </div>
            )}
          </Dropzone>

          {/* foto dokumentasi: tampil besar di section Pencapaian (kalau kosong, logo yang dipakai) */}
          <Dropzone onDrop={(files) => handleDrop(files, "photo")} accept={{ "image/*": [] }} disabled={!!uploading}>
            {({ getRootProps, getInputProps }) => (
              <div
                {...getRootProps()}
                className="relative border border-dashed p-3 text-sm text-center text-gray-500 cursor-pointer rounded hover:bg-gray-50"
              >
                <input {...getInputProps()} />
                {uploading === "photo" ? (
                  <UploadProgress {...progress} />
                ) : form.photo ? (
                  <>
                    <img src={form.photo} alt="preview foto" className="mx-auto h-28 rounded object-cover" />
                    <ImageInfo src={form.photo} originalSize={originalSize.photo} />
                  </>
                ) : (
                  <p>Foto dokumentasi (opsional) — drag & drop atau klik
                    <span className="mt-0.5 block text-xs text-gray-400">Kalau diisi, foto ini yang tampil di website (menggantikan logo)</span>
                    <span className="mt-0.5 block text-xs text-gray-400">Disarankan landscape 16:10, minimal 1200px lebar · otomatis jadi WebP maks. 1920px</span>
                  </p>
                )}
              </div>
            )}
          </Dropzone>
          {form.photo && (
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, photo: "" }))}
              className="-mt-1 text-xs text-red-500 hover:underline"
            >
              Hapus foto
            </button>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn btn-primary disabled:opacity-60"
              disabled={loading || !!uploading}
            >
              {loading ? "Menyimpan..." : initialData ? "Update" : "Tambah"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
