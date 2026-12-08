"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Dropzone from "react-dropzone";
import { FiX } from "react-icons/fi";
import { supabase } from "@/lib/supabaseClient";
import Swal from "sweetalert2";
import EnglishFields from "@/components/dashboard/shared/EnglishFields";
import PeriodPicker from "@/components/dashboard/shared/PeriodPicker";
import ImageInfo, { formatBytes } from "@/components/dashboard/shared/ImageInfo";
import UploadProgress from "@/components/dashboard/shared/UploadProgress";
import { toWebp } from "@/lib/toWebp";

export default function PortfolioModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}) {
  const [form, setForm] = useState({
    title: "",
    desc: "",
    category: [],
    date: "",
    image: [],
    tech: [],
    link: "",
    featured: false,
    featured_order: "",
  });

  const [allCategories, setAllCategories] = useState([
    "Website",
    "Mobile App",
    "UI/UX",
    "Tulisan",
    "Motion Graphics",
    "Powerpoint",
  ]);
  const [newCategory, setNewCategory] = useState("");

  const [allTechs, setAllTechs] = useState([
    "html",
    "css",
    "js",
    "react",
    "next",
    "node",
    "tailwind",
    "figma",
  ]);
  const [newTech, setNewTech] = useState("");
  const endIncomplete = useRef(false);

  // teknologi yang pernah dipakai di proyek lain ikut muncul sebagai pilihan
  useEffect(() => {
    fetch("/api/portfolio")
      .then((r) => (r.ok ? r.json() : []))
      .then((list) => {
        if (!Array.isArray(list)) return;
        const used = list.flatMap((p) => (Array.isArray(p.tech) ? p.tech : []));
        setAllTechs((prev) => [...new Set([...prev, ...used.map((t) => String(t).toLowerCase())])]);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/portfolio/categories");
        const data = await res.json();
        if (Array.isArray(data)) {
          setAllCategories(data.map((cat) => cat.name));
        }
      } catch (error) {
        console.error("Gagal ambil kategori:", error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setForm({
          title: initialData.title || "",
          desc: initialData.desc || "",
          category: Array.isArray(initialData.category)
            ? initialData.category
            : initialData.category
            ? [initialData.category]
            : [],
          date: initialData.date || "",
          image: Array.isArray(initialData.image) ? initialData.image : [],
          tech: Array.isArray(initialData.tech) ? initialData.tech : [],
          id: initialData.id, 
          link: initialData.link || "",
          title_en: initialData.title_en || "",
          desc_en: initialData.desc_en || "",
          featured: !!initialData.featured,
          featured_order: initialData.featured_order ?? "",
        });
      } else {
        setForm({
          title: "",
          desc: "",
          category: [],
          date: "",
          image: [],
          tech: [],
          link: "",
          featured: false,
          featured_order: "",
        });
      }
    }
    endIncomplete.current = false;
    if (isOpen && Array.isArray(initialData?.tech)) {
      setAllTechs((prev) => [...new Set([...prev, ...initialData.tech.map((t) => String(t).toLowerCase())])]);
    }
  }, [initialData, isOpen]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // konversi WebP saat gambar dipilih: { stage, file, result, note } | null
  const [converting, setConverting] = useState(null);
  // upload saat simpan: { done, total } | null
  const [uploadingImages, setUploadingImages] = useState(null);

  const uploadImagesToSupabase = async (files) => {
    const uploadedUrls = [];

    for (const [i, file] of files.entries()) {
      setUploadingImages({ done: i, total: files.length });
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`;

      const { error } = await supabase.storage
        .from("project-images")
        .upload(fileName, file, { contentType: file.type });

      if (error) throw new Error("Upload gagal: " + error.message);

      const { data: publicUrl } = supabase.storage
        .from("project-images")
        .getPublicUrl(fileName);

      uploadedUrls.push(publicUrl.publicUrl);
    }

    return uploadedUrls;
  };

  const handleTechToggle = (tech) => {
    setForm((prev) => ({
      ...prev,
      tech: (prev.tech || []).includes(tech)
        ? prev.tech.filter((t) => t !== tech)
        : [...(prev.tech || []), tech],
    }));
  };

  // tambah kategori baru → langsung tercentang & tersimpan ke daftar kategori
  const handleAddCategory = async () => {
    const name = newCategory.trim();
    if (!name) return;
    const exists = allCategories.find((c) => c.toLowerCase() === name.toLowerCase());
    const finalName = exists || name;
    if (!exists) {
      setAllCategories((prev) => [...prev, finalName]);
      fetch("/api/portfolio/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: finalName }),
      }).catch(() => {});
    }
    setForm((prev) => ({
      ...prev,
      category: (prev.category || []).includes(finalName) ? prev.category : [...(prev.category || []), finalName],
    }));
    setNewCategory("");
  };

  // tambah teknologi baru → langsung terpilih
  const handleAddTech = () => {
    const name = newTech.trim().toLowerCase();
    if (!name) return;
    setAllTechs((prev) => (prev.includes(name) ? prev : [...prev, name]));
    setForm((prev) => ({
      ...prev,
      tech: (prev.tech || []).includes(name) ? prev.tech : [...(prev.tech || []), name],
    }));
    setNewTech("");
  };

  // Enter di kolom "tambah" tidak mengirim form, tapi menambah item
  const onEnter = (fn) => (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      fn();
    }
  };

  // gambar langsung diubah ke WebP saat dipilih; di-upload nanti saat Simpan
  const handleImageDrop = async (acceptedFiles) => {
    if (!acceptedFiles.length) return;
    const converted = [];
    for (const [i, original] of acceptedFiles.entries()) {
      const note = acceptedFiles.length > 1 ? `Gambar ${i + 1}/${acceptedFiles.length}` : "";
      setConverting({ stage: "convert", file: original, result: null, note });
      // beri waktu layar menggambar animasi sebelum konversi (cukup berat) dimulai
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const file = await toWebp(original, { maxSize: 1920 });
      converted.push(Object.assign(file, { preview: URL.createObjectURL(file), originalSize: original.size }));
    }
    setConverting(null);
    setForm((prev) => ({
      ...prev,
      image: [...(prev.image || []), ...converted],
    }));
  };

  const removeImage = (idx) =>
    setForm((prev) => ({ ...prev, image: prev.image.filter((_, i) => i !== idx) }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.date) {
      Swal.fire("Tanggal belum diisi", "Pilih bulan dan tahun mulai proyek.", "warning");
      return;
    }
    if (endIncomplete.current) {
      Swal.fire("Tanggal belum lengkap", "Lengkapi bulan dan tahun selesai, atau kosongkan keduanya.", "warning");
      return;
    }

    const newImages = form.image.filter((img) => typeof img !== "string");
    const oldImages = form.image.filter((img) => typeof img === "string");

    let uploadedUrls = [];
    if (newImages.length > 0) {
      try {
        uploadedUrls = await uploadImagesToSupabase(newImages);
        setUploadingImages(null);
      } catch (error) {
        setUploadingImages(null);
        Swal.fire({
          icon: "error",
          title: "Upload Gagal",
          text: error.message,
        });
        return;
      }
    }

    const payload = {
      title: form.title || "",
      desc: form.desc || "",
      category: form.category || "",
      date: form.date || "",
      tech: Array.isArray(form.tech) ? form.tech : [],
      image: [...oldImages, ...uploadedUrls],
      link: form.link || "",
      title_en: form.title_en || "",
      desc_en: form.desc_en || "",
      featured: !!form.featured,
      featured_order: form.featured && form.featured_order !== "" ? Number(form.featured_order) : null,
    };

    try {
      const endpoint = form.id ? `/api/portfolio/${form.id}` : "/api/portfolio";
      const method = form.id ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Gagal menyimpan ke database");

      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: form.id
          ? "Project berhasil diupdate."
          : "Project berhasil ditambahkan.",
        timer: 1500,
        showConfirmButton: false,
      });

      onSubmit();
      onClose();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Gagal",
        text: error.message,
      });
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black/50 z-50 flex justify-center overflow-y-auto px-4 py-6">
      <div className="my-auto bg-white rounded-xl p-6 w-full max-w-2xl shadow-lg space-y-4">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-bold">Form Portofolio</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-red-500"
          >
            <FiX size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            required
            placeholder="Judul Project"
            className="input w-full"
          />
          <input
            name="desc"
            value={form.desc}
            onChange={handleChange}
            required
            placeholder="Deskripsi"
            className="input w-full"
          />
          <EnglishFields filled={!!(form.title_en || form.desc_en)}>
            <input
              name="title_en"
              value={form.title_en || ""}
              onChange={handleChange}
              placeholder="Project title (English)"
              className="input w-full bg-white"
            />
            <input
              name="desc_en"
              value={form.desc_en || ""}
              onChange={handleChange}
              placeholder="Description (English)"
              className="input w-full bg-white"
            />
          </EnglishFields>
          <PeriodPicker
            value={form.date || ""}
            onChange={(date) => setForm((prev) => ({ ...prev, date }))}
            onIncomplete={(v) => (endIncomplete.current = v)}
          />

          {/* Kategori */}
          <div className="space-y-2">
            <label className="block font-medium text-sm">Kategori</label>
            <div className="flex flex-wrap gap-2">
              {allCategories.map((cat) => (
                <label key={cat} className="flex items-center gap-1">
                  <input
                    type="checkbox"
                    value={cat}
                    checked={(form.category || []).includes(cat)}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setForm((prev) => ({
                        ...prev,
                        category: checked
                          ? [...(prev.category || []), cat]
                          : (prev.category || []).filter((c) => c !== cat),
                      }));
                    }}
                  />
                  <span className="text-sm">{cat}</span>
                </label>
              ))}
            </div>
            <div className="flex gap-2 mt-1">
              <input
                type="text"
                placeholder="Tambah kategori baru"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                onKeyDown={onEnter(handleAddCategory)}
                className="input flex-1"
              />
              <button
                type="button"
                onClick={handleAddCategory}
                className="btn btn-secondary"
              >
                Tambah
              </button>
            </div>
          </div>

          {/* Teknologi */}
          <div>
            <label className="block font-medium text-sm mb-1">
              Teknologi <span className="font-normal text-gray-400">(klik untuk pilih)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {allTechs.map((tech) => (
                <button
                  key={tech}
                  type="button"
                  onClick={() => handleTechToggle(tech)}
                  className={`border px-2 py-1 rounded text-sm ${
                    (form.tech || []).includes(tech)
                      ? "bg-[#FD853A] text-white border-[#FD853A]"
                      : "border-gray-300 bg-white text-gray-600 hover:border-[#FD853A]"
                  }`}
                >
                  {tech.toUpperCase()}
                </button>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                placeholder="Tambah teknologi baru (mis. Flutter)"
                value={newTech}
                onChange={(e) => setNewTech(e.target.value)}
                onKeyDown={onEnter(handleAddTech)}
                className="input flex-1"
              />
              <button type="button" onClick={handleAddTech} className="btn btn-secondary">
                Tambah
              </button>
            </div>
          </div>

          <input
            name="link"
            value={form.link || ""}
            onChange={handleChange}
            placeholder="Tautan proyek (opsional) — mis. https://gizify.id"
            className="input w-full"
          />

          {/* Proyek Pilihan di beranda */}
          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-orange-200 bg-orange-50/60 p-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={!!form.featured}
                onChange={(e) => setForm((prev) => ({ ...prev, featured: e.target.checked }))}
              />
              Tampilkan di &ldquo;Proyek Pilihan&rdquo; (beranda)
            </label>
            {form.featured && (
              <label className="flex items-center gap-2 text-sm text-gray-600">
                Urutan
                <input
                  type="number"
                  min="1"
                  value={form.featured_order}
                  onChange={(e) => setForm((prev) => ({ ...prev, featured_order: e.target.value }))}
                  placeholder="1"
                  className="input !w-20 !py-1"
                />
              </label>
            )}
          </div>

          {/* Upload Gambar */}
          <div>
            <label className="block font-medium text-sm mb-1">
              Upload Gambar
            </label>
            <Dropzone onDrop={handleImageDrop} accept={{ "image/*": [] }} disabled={!!converting || !!uploadingImages}>
              {({ getRootProps, getInputProps }) => (
                <div
                  {...getRootProps()}
                  className="border border-dashed border-gray-400 p-4 rounded-lg cursor-pointer text-center hover:bg-gray-50"
                >
                  <input {...getInputProps()} />
                  {converting ? (
                    <UploadProgress {...converting} />
                  ) : (
                    <p className="text-gray-600 text-sm">
                      Drag & drop gambar ke sini, atau klik untuk memilih
                      <span className="mt-0.5 block text-xs text-gray-400">
                        Bisa beberapa sekaligus · landscape 16:9 disarankan · otomatis jadi WebP maks. 1920px
                      </span>
                    </p>
                  )}
                </div>
              )}
            </Dropzone>

            {/* Preview + ukuran */}
            {(form.image || []).length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {form.image.map((img, idx) => {
                  const isNew = typeof img !== "string";
                  return (
                    <div key={isNew ? img.preview : img} className="relative">
                      <img
                        src={isNew ? img.preview : img}
                        alt="preview"
                        className="aspect-video w-full rounded border border-gray-200 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        disabled={!!uploadingImages}
                        aria-label="Hapus gambar"
                        className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white hover:bg-red-600"
                      >
                        <FiX size={14} />
                      </button>
                      {idx === 0 && (
                        <span className="absolute left-1 top-1 rounded bg-[#FD853A] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          Sampul
                        </span>
                      )}
                      {isNew ? (
                        <p className="mt-1 text-xs text-gray-500">
                          {formatBytes(img.size)} · {img.type === "image/webp" ? "WEBP" : img.type.split("/")[1]?.toUpperCase()}
                          {img.originalSize > img.size && (
                            <span className="text-green-600"> (asli {formatBytes(img.originalSize)})</span>
                          )}
                          <span className="block text-amber-600">Belum di-upload</span>
                        </p>
                      ) : (
                        <ImageInfo src={img} />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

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
              disabled={!!converting || !!uploadingImages}
              className="btn btn-primary inline-flex items-center gap-2 disabled:opacity-70"
            >
              {uploadingImages ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/50 border-t-white" />
                  Meng-upload gambar {uploadingImages.done + 1}/{uploadingImages.total}…
                </>
              ) : form.id ? (
                "Update"
              ) : (
                "Tambah"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
