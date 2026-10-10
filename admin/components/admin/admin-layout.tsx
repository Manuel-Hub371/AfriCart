"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import Link from "next/link";
import { AdminSidebarShell } from "./admin-sidebar-shell";
import { Bell, Search } from "lucide-react";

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
      <div className="min-h-screen bg-neutral-50">
        {/* Admin Sidebar (desktop + mobile) */}
        <AdminSidebarShell desktopCollapsed={collapsed} onDesktopToggle={setCollapsed} />

        {/* Main Admin Area */}
        <div
          className={`transition-[margin-left] duration-200 ${
            collapsed ? "lg:ml-20" : "lg:ml-64"
          }`}
        >
          {/* Top Header */}
          <header className="sticky top-0 z-30 h-16 bg-white border-b border-neutral-200 px-6 flex items-center justify-between">
            <div className="flex items-center gap-4 flex-1">
              <div className="relative max-w-md w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                <input
                  type="search"
                  placeholder="Search..."
                  className="w-full pl-10 pr-4 py-2 text-sm border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button className="relative p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary-600 rounded-full"></span>
              </button>
              
              <Link
                href="/"
                target="_blank"
                className="text-sm font-medium text-neutral-700 hover:text-primary-700 px-3 py-1.5 hover:bg-neutral-100 rounded-lg transition-colors"
              >
                View Storefront
              </Link>
            </div>
          </header>

          {/* Content Area */}
          <main className="p-6">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
