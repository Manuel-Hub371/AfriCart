"use client";

// Administrator route guard.
//
// Verifies (client-side, for UX) that an authenticated ADMIN session exists.
// The authoritative check is always server-side: every /api/admin/* endpoint
// re-verifies the ADMIN role. This guard only decides what to render/redirect.

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth/context";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: string[];
  redirectTo?: string;
}

function rolesOf(user: { role?: string; roles?: string[] } | null): string[] {
  if (!user) return [];
  return [
    String(user.role || "").toLowerCase(),
    ...(user.roles || []).map((r) => String(r).toLowerCase()),
  ].filter(Boolean);
}

export function ProtectedRoute({
  children,
  allowedRoles,
  redirectTo = "/admin/login",
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const allowed = (allowedRoles || []).map((r) => String(r).toLowerCase());
  const userRoles = rolesOf(user);
  const hasRole = allowed.length === 0 || allowed.some((r) => userRoles.includes(r));

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated || !user) {
      sessionStorage.setItem("redirectAfterLogin", pathname);
      router.push(redirectTo);
      return;
    }

    if (!hasRole) {
      router.push(redirectTo);
    }
  }, [isLoading, isAuthenticated, user, hasRole, router, redirectTo, pathname]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-400 font-medium">Verifying administrator access...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user || !hasRole) {
    return null;
  }

  return <>{children}</>;
}
