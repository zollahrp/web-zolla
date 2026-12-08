import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

// judul & deskripsi tab/SEO diambil dari data proyek
export async function projectMetadata(id, locale = "id") {
  const { data } = await supabase.from("portfolio").select("*").eq("id", id).maybeSingle();
  if (!data) return { title: locale === "en" ? "Project not found — Zolla" : "Proyek tidak ditemukan — Zolla" };
  const title = (locale === "en" && data.title_en) || data.title;
  const desc = (locale === "en" && data.desc_en) || data.desc || "";
  return {
    title: `${title} — Zolla`,
    description: desc.slice(0, 160),
    openGraph: { title, description: desc.slice(0, 160), images: data.image?.[0] ? [data.image[0]] : [] },
    alternates: { canonical: `${locale === "en" ? "/en" : ""}/projects/${id}`, languages: { id: `/projects/${id}`, en: `/en/projects/${id}` } },
  };
}
