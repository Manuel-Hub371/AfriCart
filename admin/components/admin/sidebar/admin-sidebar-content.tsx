"use client";

import { useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth/context";
import {
  ADMIN_NAV,
  filterNavForRoles,
  getActiveNavIds,
  type AdminNavCounts,
} from "@/lib/navigation/admin-nav";
import { AdminSidebarHeader } from "./admin-sidebar-header";
import { AdminNavigationGroup } from "./admin-navigation-group";
import { AdminAccountMenu } from "./admin-account-menu";

export interface AdminSidebarContentProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate: () => void;
  counts: AdminNavCounts;
  countsLoading?: boolean;
  variant?: "desktop" | "mobile";
}

export function AdminSidebarContent({
  collapsed,
  onToggleCollapse,
  onNavigate,
  counts,
  countsLoading = false,
  variant = "desktop",
}: AdminSidebarContentProps) {
  const pathname = usePathname() || "";
  const searchParams = useSearchParams();
  const search = searchParams?.toString() || "";
  const { user } = useAuth();

  const nav = useMemo(() => filterNavForRoles(ADMIN_NAV, user?.roles || []), [user?.roles]);
  const activeIds = useMemo(() => getActiveNavIds(nav, pathname, search), [nav, pathname, search]);

  const isEmptyNav = nav.length === 0;

  return (
    <div className="admin-sidebar-content flex h-full w-full flex-col bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 transition-colors duration-200">
      <AdminSidebarHeader
        collapsed={collapsed}
        onToggleCollapse={onToggleCollapse}
        variant={variant}
      />

      <nav
        aria-label="Admin navigation"
        className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-3 space-y-1"
      >
        {isEmptyNav ? (
          <p className="px-3 text-xs font-medium text-neutral-500 dark:text-neutral-400">
            No navigation available for this account.
          </p>
        ) : (
          nav.map((section) => (
            <AdminNavigationGroup
              key={section.id}
              section={section}
              activeIds={activeIds}
              collapsed={collapsed}
              counts={counts}
              countsLoading={countsLoading}
              onNavigate={onNavigate}
            />
          ))
        )}
      </nav>

      <div className="border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 p-3">
        <AdminAccountMenu collapsed={collapsed} />
      </div>
    </div>
  );
}
