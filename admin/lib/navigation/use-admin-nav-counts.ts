"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import type { AdminNavCounts } from "@/lib/navigation/admin-nav";

export interface UseAdminNavCountsResult {
  counts: AdminNavCounts;
  loading: boolean;
  error: boolean;
  refresh: () => void;
}

/**
 * Live sidebar badge counts, sourced from the real backend dashboard endpoint
 * (GET /api/admin/dashboard — ADMIN-authorized server-side). Re-fetches on every
 * admin navigation so counts stay fresh after approvals/rejections.
 *
 * Fails safe: on any error the counts are cleared and `error` is set, so the UI
 * never shows stale, hardcoded, or fabricated numbers.
 */
export function useAdminNavCounts(): UseAdminNavCountsResult {
  const pathname = usePathname();
  const [state, setState] = useState<{ counts: AdminNavCounts; loading: boolean; error: boolean }>(
    { counts: {}, loading: true, error: false }
  );
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const load = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: false }));
    try {
      const res = await apiFetch("/api/admin/dashboard");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const raw = Number(data?.metrics?.pendingApplications);
      if (!mountedRef.current) return;
      setState({
        counts: { pendingApplications: Number.isFinite(raw) ? raw : undefined },
        loading: false,
        error: false,
      });
    } catch {
      if (!mountedRef.current) return;
      setState({ counts: {}, loading: false, error: true });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, pathname]);

  return { counts: state.counts, loading: state.loading, error: state.error, refresh: load };
}
