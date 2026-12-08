import { orNull, saveWithOptional } from "@/lib/saveOptional";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function GET() {
  const { data, error } = await supabase
    .from("experiences")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data);
}

export async function POST(req) {
  const body = await req.json();
  const { company, period, position, desc, location, division, position_en, division_en } = body;

  // desc sudah tidak diisi dari dashboard; tetap dikirim "" kalau kolomnya wajib diisi
  const row = { company, period, position, desc: desc ?? "" };
  const { data, error } = await saveWithOptional(
    (r) => supabase.from("experiences").insert([r]).select(),
    row,
    {
      location: location || null,
      division: division || null,
      position_en: orNull(position_en),
      division_en: orNull(division_en),
    }
  );

  if (error) return Response.json({ error: error.message }, { status: 400 });
  return Response.json(data[0]);
}

export async function PUT(req) {
  const body = await req.json();
  const { id, company, period, position, desc, location, division, position_en, division_en } = body;

  const row = { company, period, position, ...(desc !== undefined && { desc }) };
  const { data, error } = await saveWithOptional(
    (r) => supabase.from("experiences").update(r).eq("id", id).select(),
    row,
    {
      location: location || null,
      division: division || null,
      position_en: orNull(position_en),
      division_en: orNull(division_en),
    }
  );

  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data[0]);
}

export async function DELETE(req) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  const { error } = await supabase.from("experiences").delete().eq("id", id);

  if (error)
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });

  return new Response(JSON.stringify({ message: "Deleted" }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}