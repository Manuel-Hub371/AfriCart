"use client";

// Administrator-only auth context.
//
// This is intentionally SEPARATE from the customer AuthProvider in the storefront
// app. It talks ONLY to the admin-scoped API surface (/api/admin/auth/*) via
// adminAuthService, so the admin application never depends on customer auth
// endpoints and cannot silently accept a non-admin customer session.

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
import { adminAuthService, type AdminSessionUser } from "./admin-service";

interface AdminAuthState {
  user: AdminSessionUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AdminAuthContextType extends AdminAuthState {
  login: (credentials: { email: string; password: string }) => Promise<AdminSessionUser>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<AdminAuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const user = await adminAuthService.me();
        if (!active) return;
        setState({ user, isAuthenticated: true, isLoading: false });
      } catch {
        if (!active) return;
        setState({ user: null, isAuthenticated: false, isLoading: false });
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (credentials: { email: string; password: string }) => {
      const user = await adminAuthService.login(credentials);
      setState({ user, isAuthenticated: true, isLoading: false });
      return user;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await adminAuthService.logout();
    } catch {
      // Always clear local state even if the server session was already gone.
    } finally {
      setState({ user: null, isAuthenticated: false, isLoading: false });
      router.push("/admin/login");
    }
  }, [router]);

  const refreshUser = useCallback(async () => {
    try {
      const user = await adminAuthService.me();
      setState({ user, isAuthenticated: true, isLoading: false });
    } catch {
      setState({ user: null, isAuthenticated: false, isLoading: false });
    }
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
