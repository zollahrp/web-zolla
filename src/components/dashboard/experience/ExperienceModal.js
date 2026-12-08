"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Swal from "sweetalert2"; // ⬅️ ini import sweetalert2
import EnglishFields from "@/components/dashboard/shared/EnglishFields";
import PeriodPicker, { parsePeriod } from "@/components/dashboard/shared/PeriodPicker";

export default function ExperienceModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}) {
  const [formData, setFormData] = useState({
    company: "",
    period: "",
    position: "",
    division: "",
    location: "",
  });

  const endIncomplete = useRef(false);

  useEffect(() => {
    endIncomplete.current = false;
    if (initialData) setFormData({ ...initialData, division: initialData.division || "", location: initialData.location || "" });
    else setFormData({ company: "", period: "", position: "", division: "", location: "" });
  }, [initialData, isOpen]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (endIncomplete.current) {
      Swal.fire("Periode belum lengkap", "Lengkapi bulan dan tahun selesai, atau kosongkan keduanya.", "warning");
      return;
    }

    const p = parsePeriod(formData.period);
    if (p.sm === "" || !p.sy) {
      Swal.fire("Periode belum lengkap", "Pilih bulan dan tahun mulai.", "warning");
      return;
    }
    if (!p.current && p.ey && p.ey * 12 + (p.em || 0) < p.sy * 12 + p.sm) {
      Swal.fire("Periode tidak valid", "Waktu selesai tidak boleh sebelum waktu mulai.", "warning");
      return;
    }

    try {
      const method = initialData ? "PUT" : "POST";

      const res = await fetch("/api/experiences", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          initialData ? { ...formData, id: initialData.id } : formData
        ),
      });

      const result = await res.json();
      if (!res.ok) {
        Swal.fire("Gagal", result.error || "Terjadi kesalahan", "error");
        return;
      }

      onSubmit(result);
      onClose();

      Swal.fire({
        icon: "success",
        title: initialData ? "Data Diperbarui" : "Data Ditambahkan",
        text: "Pengalaman kerja berhasil disimpan.",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Terjadi kesalahan", "error");
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-center overflow-y-auto px-4 py-6 bg-black/30 backdrop-blur">
      <div className="my-auto bg-white rounded-xl w-full max-w-lg p-6 shadow-lg relative">
        <h2 className="text-lg font-semibold mb-4 text-[#263650]">
          {initialData ? "Edit Pengalaman" : "Tambah Pengalaman"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="company"
            value={formData.company}
            onChange={handleChange}
            placeholder="Nama Perusahaan"
            required
            className="w-full rounded border p-2 text-base sm:text-sm"
          />
          <input
            name="position"
            value={formData.position}
            onChange={handleChange}
            placeholder="Posisi"
            required
            className="w-full rounded border p-2 text-base sm:text-sm"
          />
          <input
            name="division"
            value={formData.division}
            onChange={handleChange}
            placeholder="Divisi (opsional) — mis. IT & Digital"
            className="w-full rounded border p-2 text-base sm:text-sm"
          />
          <PeriodPicker
            value={formData.period || ""}
            onChange={(period) => setFormData((prev) => ({ ...prev, period }))}
            onIncomplete={(v) => (endIncomplete.current = v)}
          />
          <input
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Lokasi (Kota, Negara) — mis. Bogor, Indonesia"
            className="w-full rounded border p-2 text-base sm:text-sm"
          />
          <EnglishFields filled={!!(formData.position_en || formData.division_en)}>
            <input
              name="position_en"
              value={formData.position_en || ""}
              onChange={handleChange}
              placeholder="Position (English)"
              className="w-full rounded border bg-white p-2 text-base sm:text-sm"
            />
            <input
              name="division_en"
              value={formData.division_en || ""}
              onChange={handleChange}
              placeholder="Division (English)"
              className="w-full rounded border bg-white p-2 text-base sm:text-sm"
            />
          </EnglishFields>

          <div className="flex justify-end gap-2 mt-4">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-300 text-black px-4 py-2 rounded"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-[#FD853A] text-white px-4 py-2 rounded"
            >
              {initialData ? "Update" : "Tambah"}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
