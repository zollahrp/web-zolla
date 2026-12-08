"use client";
import { useEffect, useState } from "react";
import { FiEdit, FiTrash2, FiPlus } from "react-icons/fi";
import AchievementModal from "./AchievementModal";
import ImageInfo from "@/components/dashboard/shared/ImageInfo";
import Swal from "sweetalert2";

const MONTHS = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];
// nilai urut dari tanggal terakhir di teks, mis. "Mei 2025 - Juni 2025" → Juni 2025
function dateValue(d = "") {
  const parts = [...String(d).toLowerCase().matchAll(/([a-z]+)\s+(\d{4})/g)];
  const last = parts.at(-1);
  if (!last) return Number(String(d).match(/\d{4}/)?.[0] ?? 0) * 12;
  return Number(last[2]) * 12 + Math.max(0, MONTHS.indexOf(last[1]));
}

export default function AchievementTable() {
  const [data, setData] = useState({
    kompetisi: [],
    organisasi: [],
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  // 🔄 Fetch data dari Supabase
  const fetchData = async () => {
    try {
      const res = await fetch("/api/achievements");
      const result = await res.json();
      const grouped = { kompetisi: [], organisasi: [] };

      // terbaru → terlama, sama seperti di website
      [...result].sort((a, b) => dateValue(b.date) - dateValue(a.date)).forEach((item) => {
        if (grouped[item.type]) grouped[item.type].push(item);
      });

      setData(grouped);
    } catch (err) {
      console.error("Gagal fetch data:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ✅ Tambah atau Update
  const handleAdd = async (item) => {
    try {
      const method = item.id ? "PUT" : "POST";

      const res = await fetch("/api/achievements", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item),
      });

      const result = await res.json();
      if (!res.ok) {
        Swal.fire("Gagal", result.error || "Terjadi kesalahan", "error");
        return;
      }

      fetchData(); // refresh ulang
      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: item.id ? "Data diperbarui." : "Data ditambahkan.",
        timer: 1200,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Gagal menyimpan data", "error");
    }
  };

  // 🗑️ Delete dari Supabase
  const handleDelete = async (type, id) => {
    const confirm = await Swal.fire({
      title: "Hapus?",
      text: "Data yang dihapus tidak bisa dikembalikan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#FD853A",
      cancelButtonColor: "#d33",
      confirmButtonText: "Ya, hapus!",
    });

    if (!confirm.isConfirmed) return;

    try {
      const res = await fetch(`/api/achievements?id=${id}`, { method: "DELETE" });
      const result = await res.json();
      if (!res.ok) {
        Swal.fire("Gagal", result.error || "Gagal hapus data", "error");
        return;
      }

      fetchData(); // refresh
      Swal.fire("Dihapus!", "Data berhasil dihapus.", "success");
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Terjadi kesalahan saat menghapus", "error");
    }
  };

  // UI builder
  const renderTable = (type, title) => (
    <div className="mb-10">
      <h4 className="text-lg font-bold mb-4">
        {type === "kompetisi" ? "🏆" : "📌"} {title}
      </h4>
      {data[type].length === 0 ? (
        <p className="text-gray-500 italic">Belum ada data.</p>
      ) : (
        <div className="space-y-4">
          {data[type].map((item) => (
            <div key={item.id} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                  {item.logo ? (
                    <img
                      src={item.logo}
                      alt="logo"
                      className="h-12 w-12 shrink-0 rounded-full border border-gray-200 object-cover"
                    />
                  ) : (
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gray-200 bg-gray-50 text-[10px] text-gray-400">
                      no logo
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="break-words font-semibold leading-snug">{item.title}</h3>
                    <p className="break-words text-sm text-gray-600">{item.event}</p>
                    <p className="text-sm text-gray-400">{item.date}</p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-3 text-lg">
                  <button
                    onClick={() => {
                      setEditing(item);
                      setModalOpen(true);
                    }}
                    aria-label="Edit"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <FiEdit />
                  </button>
                  <button
                    onClick={() => handleDelete(type, item.id)}
                    aria-label="Hapus"
                    className="text-red-600 hover:text-red-800"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>

              {/* gambar yang dipakai + ukurannya */}
              <div className="mt-3 grid grid-cols-1 gap-3 border-t border-gray-100 pt-3 sm:grid-cols-[auto_1fr]">
                {item.photo ? (
                  <a href={item.photo} target="_blank" rel="noopener noreferrer" className="block w-full sm:w-44">
                    <img src={item.photo} alt="dokumentasi" className="aspect-[16/10] w-full rounded-md border border-gray-200 object-cover" />
                  </a>
                ) : (
                  <div className="grid aspect-[16/10] w-full place-items-center rounded-md border border-dashed bg-gray-50 px-2 text-center text-xs text-gray-400 sm:w-44">
                    Belum ada foto dokumentasi
                  </div>
                )}
                <div className="min-w-0 space-y-2 text-xs">
                  <div>
                    <p className="font-semibold text-gray-700">
                      Foto dokumentasi{" "}
                      {item.photo && <span className="font-normal text-green-600">· tampil di website</span>}
                    </p>
                    {item.photo ? <ImageInfo src={item.photo} /> : <p className="mt-1 text-gray-400">—</p>}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-700">
                      Logo{" "}
                      {!item.photo && item.logo && <span className="font-normal text-green-600">· tampil di website</span>}
                    </p>
                    {item.logo ? <ImageInfo src={item.logo} /> : <p className="mt-1 text-gray-400">—</p>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-10">
      <div className="flex justify-end">
        <button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="bg-[#FD853A] hover:bg-[#e47b2f] text-white font-semibold px-4 py-2 rounded flex items-center gap-2"
        >
          <FiPlus /> Tambah Pencapaian
        </button>
      </div>

      {renderTable("kompetisi", "Kompetisi")}
      {renderTable("organisasi", "Organisasi")}

      {modalOpen && (
        <AchievementModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSubmit={handleAdd}
          initialData={editing}
        />
      )}
    </div>
  );
}
