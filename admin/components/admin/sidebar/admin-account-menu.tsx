"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronUp, LogOut, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth/context";

export interface AdminAccountMenuProps {
  collapsed: boolean;
}

function initials(first?: string, last?: string): string {
  const a = (first || "").trim().charAt(0);
  const b = (last || "").trim().charAt(0);
  const value = `${a}${b}`.toUpperCase();
  return value || "A";
}

function displayName(first?: string, last?: string): string {
  const name = `${first || ""} ${last || ""}`.trim();
  return name || "Administrator";
}

function displayRole(roles?: string[]): string {
  const list = (roles || []).map((r) => String(r).toUpperCase());
  if (list.includes("ADMIN")) return "Administrator";
  if (list.length === 0) return "No role assigned";
  return list.join(", ");
}

export function AdminAccountMenu({ collapsed }: AdminAccountMenuProps) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={collapsed ? `${displayName(user?.firstName, user?.lastName)} account menu` : undefined}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-lg border border-neutral-200 bg-white p-2 text-left transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
          collapsed && "justify-center border-transparent p-1"
        )}
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-700 text-xs font-bold text-white">
          {initials(user?.firstName, user?.lastName)}
        </div>
        {!collapsed && (
          <>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-neutral-900">
                {displayName(user?.firstName, user?.lastName)}
              </p>
              <p className="truncate text-[10px] font-medium text-neutral-500">
                {displayRole(user?.roles)}
              </p>
            </div>
            <ChevronUp
              className={cn(
                "h-4 w-4 shrink-0 text-neutral-400 transition-transform",
                open ? "rotate-0" : "rotate-180"
              )}
              aria-hidden="true"
            />
          </>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className={cn(
            "absolute z-50 w-60 rounded-lg border border-neutral-200 bg-white p-2 shadow-xl",
            collapsed ? "bottom-0 left-full ml-2" : "bottom-full left-0 mb-2"
          )}
        >
          <div className="flex items-start gap-2.5 rounded-md px-3 py-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-700 text-sm font-bold text-white">
              {initials(user?.firstName, user?.lastName)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-neutral-900">
                {displayName(user?.firstName, user?.lastName)}
              </p>
              <p className="truncate text-[11px] text-neutral-600">{user?.email || "—"}</p>
              <p className="mt-1 inline-flex items-center gap-1 rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-medium text-primary-700">
                <User className="h-3 w-3" aria-hidden="true" />
                {displayRole(user?.roles)}
              </p>
            </div>
          </div>

          <div className="my-1 border-t border-neutral-200" />

          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            disabled={signingOut}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      )}
    </div>
  );
}
