// Hanya dipakai di server (komponen server LandingPage).
import { createClient } from "@supabase/supabase-js";
import { CV_BUCKET, CV_PATH } from "@/lib/cv";

// Seberapa sering data beranda diperbarui dari database (detik).
// Perubahan di dashboard muncul di website paling lambat selama ini.
export const LANDING_REVALIDATE = 60;

// Supabase dengan cache Next.js: hasil disimpan & dipakai ulang selama LANDING_REVALIDATE detik
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
  global: {
    fetch: (url, opts = {}) => fetch(url, { ...opts, next: { revalidate: LANDING_REVALIDATE, tags: ["landing"] } }),
  },
});

// null = tabel belum ada / gagal → komponen memakai cara lama (ambil sendiri di browser / data bawaan)
const run = async (query) => {
  try {
    const { data, error } = await query;
    return error || !Array.isArray(data) ? null : data;
  } catch {
    return null;
  }
};

/** Semua data beranda, diambil sekaligus di server. */
export async function getLandingData() {
  const [experiences, portfolio, achievements, skills, clients, settings, cvFiles] = await Promise.all([
    run(supabase.from("experiences").select("*").order("created_at", { ascending: false })),
    run(supabase.from("portfolio").select("*")),
    run(supabase.from("achievements").select("*")),
    run(supabase.from("skills").select("*")),
    run(supabase.from("clients").select("id, name, logo, sort").order("sort").order("id")),
    run(supabase.from("site_settings").select("key, value")),
    run(supabase.storage.from(CV_BUCKET).list("", { search: CV_PATH, limit: 5 })),
  ]);
  // waktu update CV (untuk ?v= di alamatnya) — null kalau tidak ditemukan
  const cvFile = cvFiles?.find((f) => f.name === CV_PATH);
  const cv = cvFile ? { updatedAt: cvFile.updated_at || cvFile.created_at } : null;
  return { experiences, portfolio, achievements, skills, clients, settings, cv };
}
