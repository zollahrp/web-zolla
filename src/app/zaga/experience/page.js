"use client";

import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import ExperienceTable from "@/components/dashboard/experience/ExperienceTable";
import ExperienceModal from "@/components/dashboard/experience/ExperienceModal";
import AuthGuard from "@/lib/AuthGuard";

export default function ExperiencePage() {
  const [experiences, setExperiences] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const addExperience = (newExp) => {
    setExperiences((prev) => [...prev, newExp]);
    setShowModal(false);
  };

  const editExperience = (updatedExp) => {
    setExperiences((prev) =>
      prev.map((exp) => (exp.id === updatedExp.id ? updatedExp : exp))
    );
    setEditing(null);
    setShowModal(false);
  };

  const deleteExperience = (id) => {
    setExperiences((prev) => prev.filter((exp) => exp.id !== id));
  };

  const handleDelete = async (id) => {
    try {
      const res = await fetch(`/api/experiences?id=${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Gagal menghapus data.");
      }

      // Refresh data: tergantung cara kamu fetch data
      await fetchExperiences();
    } catch (err) {
      console.error("Delete error:", err.message);
      Swal.fire("Gagal", err.message, "error");
    }
  };

  const fetchExperiences = async () => {
    const res = await fetch("/api/experiences");
    const data = await res.json();
    setExperiences(data);
  };

  useEffect(() => {
    fetchExperiences();
  }, []);

  return (
    <AuthGuard>
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-semibold text-[#263650] sm:text-2xl">
            Kelola <span className="text-[#FD853A]">Pengalaman Kerja</span>
          </h1>
          <button
            onClick={() => {
              setEditing(null);
              setShowModal(true);
            }}
            className="rounded bg-[#FD853A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#e56e20] sm:text-base"
          >
            + Tambah Pengalaman
          </button>
        </div>

        <ExperienceTable
          data={experiences}
          onDelete={handleDelete}
          onEdit={(exp) => {
            setEditing(exp);
            setShowModal(true);
          }}
        />

        <ExperienceModal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false);
            setEditing(null);
          }}
          onSubmit={editing ? editExperience : addExperience}
          initialData={editing}
        />
      </div>
    </AuthGuard>
  );
}
