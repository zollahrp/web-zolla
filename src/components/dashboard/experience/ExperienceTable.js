"use client";
import { useState } from "react";
import Swal from "sweetalert2";
import { FiEdit, FiTrash2 } from "react-icons/fi";

export default function ExperienceTable({ data, onDelete, onEdit }) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const totalPages = Math.ceil(data.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = data.slice(startIndex, startIndex + itemsPerPage);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Hapus Data?",
      text: "Data yang dihapus tidak bisa dikembalikan!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#FD853A",
      cancelButtonColor: "#d33",
      confirmButtonText: "Ya, Hapus!",
    }).then((result) => {
      if (result.isConfirmed) {
        onDelete(id);
        Swal.fire({
          icon: "success",
          title: "Berhasil!",
          text: "Data pengalaman berhasil dihapus.",
          timer: 1500,
          showConfirmButton: false,
        });

        if (paginatedData.length === 1 && currentPage > 1) {
          setCurrentPage((prev) => prev - 1);
        }
      }
    });
  };

  return (
    <div className="rounded-xl md:overflow-x-auto md:border md:border-gray-200 md:bg-white md:shadow-md">
      {/* HP: daftar kartu */}
      <ul className="space-y-3 md:hidden">
        {paginatedData.length === 0 && (
          <li className="rounded-xl border bg-white p-6 text-center text-sm text-gray-500">Belum ada pengalaman ditambahkan.</li>
        )}
        {paginatedData.map((item) => (
          <li key={item.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-semibold leading-snug text-gray-900">{item.company}</h3>
                <p className="mt-0.5 text-sm text-gray-600">
                  {item.position}
                  {item.division && ` · ${item.division}`}
                </p>
              </div>
              <div className="-mr-1 -mt-1 flex shrink-0 text-lg">
                <button onClick={() => onEdit(item)} aria-label="Edit" className="p-1.5 text-blue-600">
                  <FiEdit />
                </button>
                <button onClick={() => handleDelete(item.id)} aria-label="Hapus" className="p-1.5 text-red-600">
                  <FiTrash2 />
                </button>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5 text-[12px]">
              <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[#e56e20]">{item.period}</span>
              {item.location && <span className="rounded-full bg-gray-100 px-2 py-0.5 text-gray-600">{item.location}</span>}
            </div>
          </li>
        ))}
      </ul>

      <table className="hidden min-w-full divide-y divide-gray-200 text-left text-sm md:table">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-4 font-semibold text-gray-700">Perusahaan</th>
            <th className="px-6 py-4 font-semibold text-gray-700">Periode</th>
            <th className="px-6 py-4 font-semibold text-gray-700">Posisi</th>
            <th className="px-6 py-4 font-semibold text-gray-700">Divisi</th>
            <th className="px-6 py-4 font-semibold text-gray-700">Lokasi</th>
            <th className="px-6 py-4 font-semibold text-gray-700 text-center">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 text-gray-800">
          {paginatedData.length === 0 ? (
            <tr>
              <td colSpan="6" className="px-6 py-6 text-center text-gray-500">
                Belum ada pengalaman ditambahkan.
              </td>
            </tr>
          ) : (
            paginatedData.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4">{item.company}</td>
                <td className="px-6 py-4">{item.period}</td>
                <td className="px-6 py-4">{item.position}</td>
                <td className="px-6 py-4">{item.division || "-"}</td>
                <td className="px-6 py-4">{item.location || "-"}</td>
                <td className="px-6 py-4 text-center">
                  <div className="flex justify-center items-center gap-3">
                    <button
                      onClick={() => onEdit(item)}
                      className="text-blue-600 hover:text-blue-800"
                      title="Edit"
                    >
                      <FiEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-red-600 hover:text-red-800"
                      title="Hapus"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination */}
      {data.length > itemsPerPage && (
        <div className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm text-gray-600 md:px-6">
          <p>
            Menampilkan {startIndex + 1} -{" "}
            {Math.min(startIndex + itemsPerPage, data.length)} dari {data.length}
          </p>

          <div className="flex flex-wrap gap-1">
            <button
              onClick={() => setCurrentPage((prev) => prev - 1)}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded ${
                currentPage === 1
                  ? "bg-gray-200 text-gray-400"
                  : "bg-white border hover:bg-gray-100"
              }`}
            >
              Prev
            </button>

            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-3 py-1 rounded border ${
                  currentPage === i + 1
                    ? "bg-[#FD853A] text-white"
                    : "bg-white hover:bg-gray-100"
                }`}
              >
                {i + 1}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((prev) => prev + 1)}
              disabled={currentPage === totalPages}
              className={`px-3 py-1 rounded ${
                currentPage === totalPages
                  ? "bg-gray-200 text-gray-400"
                  : "bg-white border hover:bg-gray-100"
              }`}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
