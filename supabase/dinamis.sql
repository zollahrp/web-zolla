-- ============================================================
-- Data dinamis untuk website (jalankan SEKALI di Supabase → SQL Editor)
-- Aman dijalankan ulang (pakai "if not exists" / "on conflict").
-- ============================================================

-- 1) Proyek Pilihan di beranda: dicentang dari dashboard Portfolio
alter table public.portfolio add column if not exists featured boolean not null default false;
alter table public.portfolio add column if not exists featured_order integer;

-- isi awal: 6 proyek yang sekarang tampil di beranda
update public.portfolio p
set featured = true, featured_order = v.o
from (values ('mauna', 1), ('gliso', 2), ('sikafa', 3), ('limbo', 4), ('lingkar hijau', 5), ('fishco', 6)) as v(k, o)
where lower(p.title) like '%' || v.k || '%'
  and not exists (select 1 from public.portfolio where featured);

-- 2) Foto hari-H / saat juara di Pencapaian (kalau kosong, logo yang dipakai)
alter table public.achievements add column if not exists photo text;

-- 3) Skills (pil-pil di section Keahlian)
create table if not exists public.skills (
  id bigint generated always as identity primary key,
  name text not null,
  icon text,                                  -- kunci ikon (lihat src/lib/skillIcons.js) atau slug simpleicons.org
  color text not null default '#FFFFFF',      -- warna ikon saat di-hover
  row_index smallint not null default 1 check (row_index between 1 and 3),
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.skills enable row level security;
drop policy if exists "skills: semua boleh baca" on public.skills;
create policy "skills: semua boleh baca" on public.skills for select using (true);
drop policy if exists "skills: admin boleh ubah" on public.skills;
create policy "skills: admin boleh ubah" on public.skills for all to authenticated using (true) with check (true);

insert into public.skills (name, icon, color, row_index, sort)
select * from (values
  ('HTML', 'html', '#E34F26', 1, 1),
  ('CSS', 'css', '#1572B6', 1, 2),
  ('JavaScript', 'javascript', '#F7DF1E', 1, 3),
  ('PHP', 'php', '#777BB4', 1, 4),
  ('Java', 'java', '#F89820', 1, 5),
  ('Python', 'python', '#FFD43B', 1, 6),
  ('React JS', 'react', '#61DAFB', 1, 7),
  ('Next JS', 'nextjs', '#FFFFFF', 1, 8),
  ('Laravel', 'laravel', '#FF2D20', 1, 9),
  ('Flutter', 'flutter', '#54C5F8', 1, 10),
  ('Tailwind', 'tailwind', '#38BDF8', 2, 11),
  ('Figma', 'figma', '#F24E1E', 2, 12),
  ('Canva', 'canva', '#00C4CC', 2, 13),
  ('After Effects', 'aftereffects', '#9999FF', 2, 14),
  ('Premiere Pro', 'premiere', '#9999FF', 2, 15),
  ('Photoshop', 'photoshop', '#31A8FF', 2, 16),
  ('Unity', 'unity', '#FFFFFF', 2, 17),
  ('TensorFlow', 'tensorflow', '#FF6F00', 2, 18),
  ('PyTorch', 'pytorch', '#EE4C2C', 2, 19),
  ('OpenCV', 'opencv', '#5C3EE8', 2, 20),
  ('Research', 'research', '#FBBF24', 3, 21),
  ('Critical Thinking', 'idea', '#FACC15', 3, 22),
  ('Scientific Writing', 'book', '#A5B4FC', 3, 23),
  ('Business Model Canvas', 'board', '#34D399', 3, 24),
  ('Pitching', 'presentation', '#F472B6', 3, 25)
) as v(name, icon, color, row_index, sort)
where not exists (select 1 from public.skills);

-- 4) Pengaturan website (angka & nomor WA)
create table if not exists public.site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
drop policy if exists "settings: semua boleh baca" on public.site_settings;
create policy "settings: semua boleh baca" on public.site_settings for select using (true);
drop policy if exists "settings: admin boleh ubah" on public.site_settings;
create policy "settings: admin boleh ubah" on public.site_settings for all to authenticated using (true) with check (true);

insert into public.site_settings (key, value) values
  ('competitions_joined', '24'),
  ('clients_count', '9'),
  ('whatsapp', '6281289326329')
on conflict (key) do nothing;

-- 5) Lokasi pengalaman kerja (Kota, Negara) — tampil di section Pengalaman
alter table public.experiences add column if not exists location text;

-- 6) Divisi pengalaman kerja — tampil di bawah nama perusahaan
alter table public.experiences add column if not exists division text;

-- 7) Versi bahasa Inggris (website /en). Kalau kosong, versi Indonesia yang tampil.
alter table public.portfolio add column if not exists title_en text;
alter table public.portfolio add column if not exists desc_en text;
alter table public.achievements add column if not exists title_en text;
alter table public.achievements add column if not exists event_en text;
alter table public.experiences add column if not exists position_en text;
alter table public.experiences add column if not exists division_en text;
