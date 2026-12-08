"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

// batas tunggu respons Supabase — supaya tombol tidak "diam" tanpa kabar di HP
const TIMEOUT_MS = 20000;

const withTimeout = (promise) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Koneksi terlalu lama. Cek internet lalu coba lagi.")), TIMEOUT_MS)
    ),
  ]);

const friendly = (msg = "") => {
  if (/invalid login credentials/i.test(msg)) return "Email atau password salah.";
  if (/email not confirmed/i.test(msg)) return "Email belum dikonfirmasi. Cek inbox email kamu.";
  if (/failed to fetch|network|load failed/i.test(msg)) return "Tidak bisa terhubung ke server. Cek koneksi internet.";
  return msg || "Terjadi kesalahan. Coba lagi.";
};

export default function Masuk() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);

    try {
      // iPhone sering menambah spasi / huruf besar otomatis dari saran keyboard
      const { data, error } = await withTimeout(
        supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
      );
      if (error) throw error;

      try {
        localStorage.setItem("token", data.session.access_token);
      } catch {
        // Safari mode privat lama bisa menolak localStorage — sesi Supabase tetap jalan
      }
      router.replace("/zaga");
    } catch (err) {
      setError(friendly(err?.message));
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-gradient-to-br from-gray-100 to-white px-4 py-24">
      <div className="w-full max-w-md rounded-xl border bg-white p-6 shadow-md sm:p-8">
        <h1 className="mb-6 text-center text-2xl font-bold text-gray-800">
          Masuk ke <span className="text-orange-500">Zaga</span>
        </h1>

        <form onSubmit={handleLogin} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-600">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              placeholder="email kamu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              // 16px: mencegah Safari iPhone otomatis zoom saat input diketuk
              className="w-full rounded-lg border px-4 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-600">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPass ? "text" : "password"}
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg border px-4 py-2.5 pr-20 text-base focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute inset-y-0 right-2 my-auto h-8 rounded px-2 text-xs font-semibold text-gray-500 hover:text-gray-800"
              >
                {showPass ? "Sembunyi" : "Lihat"}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !email || !password}
            className="w-full rounded-lg bg-orange-500 py-2.5 font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
          >
            {loading ? "Memproses…" : "Masuk"}
          </button>
        </form>
      </div>
    </div>
  );
}
