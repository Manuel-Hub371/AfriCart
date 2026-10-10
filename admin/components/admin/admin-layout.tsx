"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { ShieldCheck, Store } from "lucide-react";
import Link from "next/link";
import { AdminSidebarShell } from "./admin-sidebar-shell";

const COLLAPSE_KEY = "africart_admin_sidebar_collapsed";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const stored = window.localStorage.getItem(COLLAPSE_KEY);
      if (stored === "true") setCollapsed(true);
    } catch {
      // ignore
    }
  }, []);

  return (
    <ProtectedRoute allowedRoles={["admin"]} redirectTo="/admin/login">
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased">
        {/* Admin Sidebar (desktop + mobile) */}
        <AdminSidebarShell desktopCollapsed={collapsed} onDesktopToggle={setCollapsed} />

        {/* Main Admin Area */}
        <div
          className={`flex min-w-0 flex-1 flex-col overflow-hidden bg-slate-950 transition-[margin-left] duration-200 ${
            collapsed ? "lg:ml-20" : "lg:ml-72"
          }`}
        >
          {/* Top Navbar */}
          <header className="h-16 bg-slate-900 border-b border-slate-800 px-4 lg:px-6 flex items-center justify-between sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400 font-semibold">
                <span className="text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Authorized Admin Mode
                </span>
              </div>
              <div className="lg:hidden text-xs font-semibold text-slate-300">
                <span className="text-emerald-400 font-bold uppercase tracking-widest">
                  ADMIN
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 lg:gap-4">
              <Link
                href="/vendor"
                className="text-xs font-semibold text-slate-400 hover:text-slate-200 bg-slate-800 hover:bg-slate-700 px-2.5 py-1.5 lg:px-3 rounded-lg border border-slate-700 transition-colors flex items-center gap-1.5"
              >
                <Store className="w-3.5 h-3.5 text-emerald-400" />{" "}
                <span className="hidden sm:inline">Vendor View</span>
              </Link>
              <Link
                href="/"
                target="_blank"
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-800/80 px-2.5 py-1.5 lg:px-3 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <span className="hidden sm:inline">Storefront Live</span> ↗
              </Link>
            </div>
          </header>

          {/* Content Area */}
          <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto bg-slate-950">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
