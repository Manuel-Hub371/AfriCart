"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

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
    <div className="h-16 flex items-center justify-between px-4 border-b border-neutral-200">
      {collapsed && !isMobile ? (
        <Link
          href="/admin/dashboard"
          className="flex items-center justify-center w-full"
          title="AfriCart Admin"
        >
          <div className="w-8 h-8 rounded-lg bg-primary-700 text-white flex items-center justify-center font-bold text-sm">
            A
          </div>
        </Link>
      ) : (
        <>
          <Link href="/admin/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary-700 text-white flex items-center justify-center font-bold text-sm">
              A
            </div>
            <div>
              <div className="font-bold text-sm text-neutral-900">AfriCart</div>
              <div className="text-xs text-neutral-500 font-medium">Admin</div>
            </div>
          </Link>

          <button
            onClick={onToggleCollapse}
            className="p-1.5 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-md transition-colors"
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
  );
}
