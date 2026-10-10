"use client";

import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { useAdminNavCounts } from "@/lib/navigation/use-admin-nav-counts";
import { AdminSidebarContent } from "./sidebar/admin-sidebar-content";

const COLLAPSE_KEY = "africart_admin_sidebar_collapsed";

export interface AdminSidebarShellProps {
  /** Desktopsidebar is shown when `true`; mobile drawer uses internal state. */
  desktopCollapsed?: boolean;
  onDesktopToggle?: (collapsed: boolean) => void;
}

export function AdminSidebarShell({
  desktopCollapsed,
  onDesktopToggle,
}: AdminSidebarShellProps) {
  const { counts, loading } = useAdminNavCounts();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Initialize collapse from localStorage on desktop.
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const stored = window.localStorage.getItem(COLLAPSE_KEY);
      if (stored === "true") setCollapsed(true);
      else if (stored === "false") setCollapsed(false);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(COLLAPSE_KEY, collapsed ? "true" : "false");
      }
    } catch {
      // ignore
    }
  }, [collapsed]);

  const handleToggleCollapse = () => {
    setCollapsed((v) => {
      const next = !v;
      onDesktopToggle?.(next);
      return next;
    });
  };

  const handleExpandSidebar = () => {
    setCollapsed(false);
    onDesktopToggle?.(false);
  };

  const handleCloseMobile = () => setMobileOpen(false);

  // Desktop rail
  const railClasses = `hidden lg:fixed lg:inset-y-0 lg:flex lg:flex-col z-50 bg-slate-900 border-r border-slate-800 transition-[width] duration-200 ${
    (desktopCollapsed ?? collapsed) ? "lg:w-20" : "lg:w-72"
  }`;

  return (
    <>
      {/* Mobile top bar button */}
      <div className="lg:hidden flex h-14 items-center border-b border-slate-800 bg-slate-900 px-3">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open admin navigation"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 text-slate-300 transition-colors hover:bg-slate-800"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="ml-2 text-sm font-semibold text-slate-100">Admin</span>
      </div>

      {/* Desktop sidebar */}
      <aside className={railClasses} aria-label="Admin navigation">
        <AdminSidebarContent
          collapsed={desktopCollapsed ?? collapsed}
          onToggleCollapse={handleToggleCollapse}
          onExpandSidebar={handleExpandSidebar}
          onNavigate={() => {}}
          counts={counts}
          countsLoading={loading}
          variant="desktop"
        />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden">
          <div
            className="fixed inset-0 z-40 bg-slate-950/70"
            onClick={handleCloseMobile}
            aria-hidden="true"
          />
          <aside
            className="fixed inset-y-0 left-0 z-50 flex w-full max-w-xs flex-col bg-slate-900 border-r border-slate-800 shadow-xl"
            aria-label="Mobile admin navigation"
          >
            <AdminSidebarContent
              collapsed={false}
              onToggleCollapse={handleCloseMobile}
              onExpandSidebar={handleExpandSidebar}
              onNavigate={handleCloseMobile}
              counts={counts}
              countsLoading={loading}
              variant="mobile"
            />
          </aside>
        </div>
      )}
    </>
  );
}
