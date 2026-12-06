"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { FiSettings } from "react-icons/fi";
import AuthGuard from "@/lib/AuthGuard";
import { supabase } from "@/lib/supabaseClient";
import { DEFAULT_SETTINGS } from "@/lib/siteSettings";

const FIELDS = [
  {
    key: "competitions_joined",
    label: "Jumlah kompetisi yang pernah diikuti",
    hint: "Angka \"Kompetisi\" di section Pencapaian.",
    type: "number",
  },
  {
    key: "clients_count",
    label: "Jumlah klien & kolaborasi",
    hint: "Tampil sebagai \"9+ klien & kolaborasi\" di CTA sebelum footer.",
    type: "number",
  },
  {
    key: "whatsapp",
    label: "Nomor WhatsApp",
    hint: "Tujuan tombol \"Mulai Diskusi Gratis\". Boleh 0812… atau 62812…",
    type: "tel",
  },
];

export default function SettingsPage() {
  const [values, setValues] = useState(DEFAULT_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [missingTable, setMissingTable] = useState(false);

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("key, value")
      .then(({ data, error }) => {
        if (error) return setMissingTable(true);
        setValues((prev) => ({ ...prev, ...Object.fromEntries((data || []).map((r) => [r.key, r.value])) }));
      });
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const rows = FIELDS.map(({ key }) => ({ key, value: String(values[key] ?? "").trim(), updated_at: new Date().toISOString() }));
    const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
    setSaving(false);
    if (error) return Swal.fire("Gagal", error.message, "error");
    Swal.fire({ icon: "success", title: "Tersimpan", timer: 1000, showConfirmButton: false });
  };

  return (
    <AuthGuard>
      <div className="max-w-xl space-y-6">
        <div className="flex items-center gap-2">
          <FiSettings className="text-[#FD853A]" size={22} />
          <h1 className="text-2xl font-bold text-[#263650]">Pengaturan Website</h1>
        </div>

        {missingTable && (
          <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
            Tabel <code>site_settings</code> belum ada. Jalankan file <code>supabase/dinamis.sql</code> di Supabase → SQL Editor
            dulu. Sementara itu website memakai nilai bawaan di bawah.
          </p>
        )}

        <form onSubmit={save} className="space-y-5 rounded-xl bg-white p-6 shadow-sm">
          {FIELDS.map(({ key, label, hint, type }) => (
            <label key={key} className="block">
              <span className="block text-sm font-semibold text-gray-800">{label}</span>
              <input
                type={type}
                value={values[key] ?? ""}
                onChange={(e) => setValues((p) => ({ ...p, [key]: e.target.value }))}
                className="input mt-1"
              />
              <span className="mt-1 block text-xs text-gray-500">{hint}</span>
            </label>
          ))}
          <button type="submit" disabled={saving || missingTable} className="btn btn-primary disabled:opacity-60">
            {saving ? "Menyimpan…" : "Simpan"}
          </button>
        </form>
      </div>
    </AuthGuard>
  );
}
