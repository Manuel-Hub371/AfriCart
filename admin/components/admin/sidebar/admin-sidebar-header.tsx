"use client";

import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen, ShieldCheck, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdminSidebarHeaderProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  /** Desktop shows a collapse control; the mobile drawer shows a close button. */
  variant?: "desktop" | "mobile";
}

export function AdminSidebarHeader({
  collapsed,
  onToggleCollapse,
  variant = "desktop",
}: AdminSidebarHeaderProps) {
  const isMobile = variant === "mobile";
  return (
    <div
      className={cn(
        "flex items-center border-b border-slate-800",
        collapsed ? "flex-col gap-2 px-2 py-3" : "h-16 justify-between px-3"
      )}
    >
      <Link
        href="/admin/dashboard"
        className={cn(
          "flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70",
          collapsed && "justify-center"
        )}
        aria-label="AfriCart Admin home"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-lg font-black text-slate-950 shadow-lg shadow-emerald-500/20">
          A
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <span className="block truncate text-base font-extrabold leading-none tracking-tight text-white">
              AfriCart
            </span>
            <span className="mt-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-emerald-400">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" /> Admin
            </span>
          </div>
        )}
      </Link>

      <button
        type="button"
        onClick={onToggleCollapse}
        aria-label={
          isMobile ? "Close navigation" : collapsed ? "Expand sidebar" : "Collapse sidebar"
        }
        aria-pressed={isMobile ? undefined : collapsed}
        title={isMobile ? "Close" : collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70"
      >
        {isMobile ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : collapsed ? (
          <PanelLeftOpen className="h-[18px] w-[18px]" aria-hidden="true" />
        ) : (
          <PanelLeftClose className="h-[18px] w-[18px]" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
