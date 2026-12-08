"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

// Cek sesi login langsung dari Supabase (bukan dari salinan token di localStorage,
// yang bisa hilang/basi di Safari iPhone) — kalau belum login, kembali ke /masuk.
function AuthGuard({ children }) {
  const router = useRouter();
  const [ok, setOk] = useState(false);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      if (data?.session) setOk(true);
      else router.replace("/masuk");
    });
    return () => {
      alive = false;
    };
  }, [router]);

  if (!ok) return null;
  return <>{children}</>;
}

export default AuthGuard;
