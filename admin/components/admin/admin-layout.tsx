"use client";

import { useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/protected-route";
import Link from "next/link";
import { AdminSidebarShell } from "./admin-sidebar-shell";
import { AdminModuleTabs } from "./admin-module-tabs";
import { Bell, Search, ExternalLink } from "lucide-react";
import { useAuth } from "@/lib/auth/context";

const COLLAPSE_KEY = "africart_admin_sidebar_collapsed";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();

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
      <div className="admin-app min-h-screen bg-neutral-50 dark:bg-neutral-950 transition-colors duration-200">
        {/* Admin Sidebar (desktop + mobile) */}
        <AdminSidebarShell desktopCollapsed={collapsed} onDesktopToggle={setCollapsed} />

        {/* Main Admin Area */}
      <div
          className={`admin-main transition-[margin-left] duration-200 ${
            collapsed ? "admin-main-collapsed lg:ml-20" : "lg:ml-64"
          }`}
        >
          {/* Top Header - Modern Design */}
          <header className="admin-header sticky top-0 z-30 h-16 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-lg border-b border-neutral-200 dark:border-neutral-800 px-6 flex items-center justify-between shadow-sm">
            <div className="flex min-w-0 items-center gap-7 flex-1">
              <div className="admin-header-breadcrumb">AfriCart / <strong>Overview</strong></div>
              <div className="relative max-w-md w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 dark:text-neutral-500" />
                <input
                  type="search"
                  placeholder="Search marketplace..."
                  className="w-full pl-10 pr-4 py-2 text-sm bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 text-neutral-900 dark:text-white placeholder:text-neutral-400 dark:placeholder:text-neutral-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-400 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button 
                className="relative p-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary-600 dark:bg-primary-500 rounded-full ring-2 ring-white dark:ring-neutral-900"></span>
              </button>
              
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-primary-700 dark:hover:text-primary-400 px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>View Storefront</span>
              </Link>
              <div className="admin-header-profile">
                <div className="admin-header-avatar">{`${user?.firstName?.[0] || "A"}${user?.lastName?.[0] || "D"}`.toUpperCase()}</div>
                <div className="hidden xl:block">
                  <strong>{`${user?.firstName || "Admin"} ${user?.lastName || "User"}`}</strong>
                  <small>{user?.roles?.includes("ADMIN") ? "Administrator" : "Admin"}</small>
                </div>
              </div>
            </div>
          </header>

          {/* Content Area */}
          <main className="admin-content p-6">
            <AdminModuleTabs />
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
