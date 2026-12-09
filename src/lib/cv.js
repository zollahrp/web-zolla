// CV di Supabase Storage. File selalu disimpan dengan nama yang sama (upload baru menimpa yang lama),
// jadi tidak perlu tabel database. `?v=` (waktu update) memastikan browser memuat versi terbaru.
export const CV_BUCKET = "cv-files";
export const CV_PATH = "CV_Zolla Perdana Putra Harahap.pdf";

const BASE = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${CV_BUCKET}/${encodeURIComponent(CV_PATH)}`;

/** Alamat publik CV; `version` = updated_at file (opsional) */
export function cvUrl(version) {
  return version ? `${BASE}?v=${encodeURIComponent(new Date(version).getTime())}` : BASE;
}
