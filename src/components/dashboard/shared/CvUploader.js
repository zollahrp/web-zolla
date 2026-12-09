"use client";

import { useEffect, useState } from "react";
import Dropzone from "react-dropzone";
import Swal from "sweetalert2";
import { FiDownload, FiExternalLink, FiFileText, FiUploadCloud } from "react-icons/fi";
import { supabase } from "@/lib/supabaseClient";
import { CV_BUCKET, CV_PATH, cvUrl } from "@/lib/cv";
import { formatBytes } from "@/components/dashboard/shared/ImageInfo";

const MAX_MB = 10;

const fmtDate = (d) =>
  d ? new Date(d).toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";

/** Kartu CV di dashboard: info file sekarang + ganti dengan PDF baru (menimpa file lama). */
export default function CvUploader() {
  const [file, setFile] = useState(undefined); // undefined = memuat, null = belum ada
  const [uploading, setUploading] = useState(null); // { name, size } selama upload

  const load = async () => {
    const { data } = await supabase.storage.from(CV_BUCKET).list("", { search: CV_PATH, limit: 5 });
    setFile(data?.find((f) => f.name === CV_PATH) ?? null);
  };

  useEffect(() => {
    load();
  }, []);

  const handleDrop = async (accepted, rejected) => {
    if (rejected?.length) {
      const tooBig = rejected[0].errors?.some((e) => e.code === "file-too-large");
      return Swal.fire("File tidak bisa dipakai", tooBig ? `Ukuran maksimal ${MAX_MB} MB.` : "Pilih file PDF.", "warning");
    }
    const pdf = accepted[0];
    if (!pdf) return;
    setUploading({ name: pdf.name, size: pdf.size });
    const { error } = await supabase.storage.from(CV_BUCKET).upload(CV_PATH, pdf, {
      upsert: true, // timpa CV lama
      contentType: "application/pdf",
      cacheControl: "60",
    });
    setUploading(null);
    if (error) {
      const policy = /row-level security|policy|unauthorized|not allowed/i.test(error.message);
      return Swal.fire({
        icon: "error",
        title: "Upload gagal",
        html: policy
          ? `Akun dashboard belum diizinkan menulis ke bucket <code>${CV_BUCKET}</code>.<br/>Jalankan SQL izin storage CV (bagian 9 di <code>supabase/dinamis.sql</code>), lalu coba lagi.<br/><br/><small>${error.message}</small>`
          : error.message,
      });
    }
    await load();
    Swal.fire({
      icon: "success",
      title: "CV diperbarui",
      text: "Tombol “Run Zolla.cv” di website memakai CV baru paling lambat ±1 menit.",
      timer: 2500,
      showConfirmButton: false,
    });
  };

  const url = file ? cvUrl(file.updated_at || file.created_at) : null;

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <FiFileText className="text-[#FD853A]" size={20} />
        <h2 className="text-lg font-bold text-[#263650]">CV (tombol &ldquo;Run Zolla.cv&rdquo;)</h2>
      </div>

      {/* CV sekarang */}
      <div className="mb-4 flex flex-col gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between">
        {file === undefined ? (
          <span className="skeleton h-10 w-64 rounded-md" />
        ) : file ? (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">{CV_PATH}</p>
            <p className="text-xs text-gray-500">
              {formatBytes(file.metadata?.size)} · diperbarui {fmtDate(file.updated_at || file.created_at)}
            </p>
          </div>
        ) : (
          <p className="text-sm text-gray-500">Belum ada CV yang diunggah.</p>
        )}
        {url && (
          <div className="flex shrink-0 gap-2">
            <a href={url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary inline-flex items-center gap-1.5 text-sm">
              <FiExternalLink /> Lihat
            </a>
            <a href={url} download={CV_PATH} className="btn btn-secondary inline-flex items-center gap-1.5 text-sm">
              <FiDownload /> Unduh
            </a>
          </div>
        )}
      </div>

      {/* ganti CV */}
      <Dropzone
        onDrop={handleDrop}
        accept={{ "application/pdf": [".pdf"] }}
        multiple={false}
        maxSize={MAX_MB * 1024 * 1024}
        disabled={!!uploading}
      >
        {({ getRootProps, getInputProps, isDragActive }) => (
          <div
            {...getRootProps()}
            className={`grid min-h-[140px] cursor-pointer place-items-center rounded-xl border-2 border-dashed p-5 text-center text-sm transition ${
              isDragActive ? "border-[#FD853A] bg-orange-50" : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
            }`}
          >
            <input {...getInputProps()} />
            {uploading ? (
              <div className="flex items-center gap-3 text-left">
                <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-gray-200 border-t-[#FD853A]" />
                <span>
                  <span className="block font-semibold text-gray-800">Meng-upload CV…</span>
                  <span className="block text-xs text-gray-500">
                    {uploading.name} · {formatBytes(uploading.size)}
                  </span>
                </span>
              </div>
            ) : (
              <span className="text-gray-500">
                <FiUploadCloud className="mx-auto mb-2 text-gray-400" size={26} />
                <span className="block font-semibold text-gray-700">{file ? "Ganti CV" : "Upload CV"} — drag & drop PDF atau klik</span>
                <span className="mt-1 block text-xs text-gray-400">
                  Hanya PDF, maks. {MAX_MB} MB · menggantikan CV lama · tampil di website ±1 menit setelah upload
                </span>
              </span>
            )}
          </div>
        )}
      </Dropzone>
    </div>
  );
}
