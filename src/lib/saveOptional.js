// Simpan ke Supabase sambil melewati kolom opsional yang belum dibuat di database
// (kolom-kolom ini ditambahkan lewat supabase/dinamis.sql). Kalau Supabase menolak
// karena kolom belum ada, kolom itu dibuang lalu dicoba lagi — kolom lain tetap tersimpan.
export async function saveWithOptional(run, row, optional = {}) {
  const extra = Object.fromEntries(Object.entries(optional).filter(([, v]) => v !== undefined));
  for (;;) {
    const res = await run({ ...row, ...extra });
    const missing = res.error && Object.keys(extra).find((k) => res.error.message?.includes(k));
    if (!missing) return res;
    delete extra[missing];
  }
}

/** "" → null, undefined tetap undefined (= tidak diubah) */
export const orNull = (v) => (v === undefined ? undefined : v || null);
