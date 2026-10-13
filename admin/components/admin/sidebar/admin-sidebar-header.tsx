"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { ThemeToggle } from "../theme-toggle";

export interface AdminSidebarHeaderProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  variant?: "desktop" | "mobile";
}

export function AdminSidebarHeader({
  collapsed,
  onToggleCollapse,
  variant = "desktop",
}: AdminSidebarHeaderProps) {
  const isMobile = variant === "mobile";

  return (
    <div className="border-b border-neutral-200 dark:border-neutral-800">
      <div className="h-16 flex items-center justify-between px-4">
        {collapsed && !isMobile ? (
          <Link
            href="/admin/dashboard"
            className="flex items-center justify-center w-full"
            title="AfriCart Admin"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-primary text-white flex items-center justify-center font-bold text-sm shadow-lg">
              A
            </div>
          </Link>
        ) : (
          <>
            <Link href="/admin/dashboard" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-primary text-white flex items-center justify-center font-bold text-sm shadow-lg">
                A
              </div>
              <div>
                <div className="font-bold text-sm text-neutral-900 dark:text-white">AfriCart</div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400 font-medium">Admin</div>
              </div>
            </Link>

            <button
              onClick={onToggleCollapse}
              className="p-1.5 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-md transition-colors"
              aria-label={isMobile ? "Close navigation" : (collapsed ? "Expand sidebar" : "Collapse sidebar")}
            >
              {isMobile ? (
                <X className="w-5 h-5" />
              ) : collapsed ? (
                <ChevronRight className="w-5 h-5" />
              ) : (
                <ChevronLeft className="w-5 h-5" />
              )}
            </button>
          </>
        )}
      </div>
      
      {!collapsed && (
        <div className="px-4 pb-3">
          <ThemeToggle />
        </div>
      )}
    </div>
  );
}
