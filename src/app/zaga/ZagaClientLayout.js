'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import Sidebar from '@/components/dashboard/layout/sidebar';
import Header from '@/components/dashboard/layout/Header';

export default function ZagaClientLayout({ children }) {
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // laci menu di HP
  const router = useRouter();
  const pathname = usePathname();

  // tutup laci menu setiap pindah halaman
  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/masuk');
      }
      setIsAuthChecked(true);
    };

    checkSession();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.push('/masuk');
      }
    });

    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  if (!isAuthChecked) return <p className="p-10 text-center">Loading...</p>;

  return (
    <div className="flex min-h-[100svh] bg-gray-50">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {/* min-w-0: supaya tabel lebar bisa di-scroll, bukan melebarkan halaman */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <Header onToggleSidebar={() => setSidebarOpen((v) => !v)} />
        <main className="min-w-0 flex-1 bg-gray-50 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
