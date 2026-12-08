"use client";

import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("token");
    router.push("/masuk");
  };

  return (
    <button
      onClick={handleLogout}
      className="rounded bg-red-500 px-3 py-2 text-sm text-white transition hover:bg-red-600 sm:px-4"
    >
      Keluar
    </button>
  );
}
