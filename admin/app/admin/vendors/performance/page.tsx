"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, RefreshCw, Store, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VendorManagementTabs } from "@/components/admin/vendor-management-tabs";
import { apiFetch } from "@/lib/api/client";

type VendorMetrics = {
  totalVendors: number;
  activeStores: number;
  suspendedStores: number;
  approvedVendors: number;
  pendingApplications: number;
  rejectedApplications: number;
};

function formatCount(value: unknown, fallback = "—") {
  if (value === null || value === undefined || value === "") return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number.toLocaleString("en-US") : fallback;
}

function safeCount(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export default function VendorPerformancePage() {
  const [metrics, setMetrics] = useState<VendorMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiFetch("/api/admin/dashboard");
      if (!response.ok) throw new Error("Failed to load vendor performance data");
      const data = await response.json();
      setMetrics(data.metrics && typeof data.metrics === "object" ? data.metrics : null);
    } catch (err: any) {
      setError(err?.message || "Failed to load vendor performance data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <>
      <VendorManagementTabs />
      {loading ? (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-3 border-neutral-200 border-t-primary-600" />
          <p className="text-sm text-neutral-600">Loading vendor performance...</p>
        </div>
      ) : error || !metrics ? (
        <div className="mx-auto mt-16 max-w-md rounded-lg border border-neutral-200 bg-white p-6 text-center">
          <AlertCircle className="mx-auto mb-3 h-8 w-8 text-red-600" />
          <h1 className="text-base font-semibold text-neutral-900">Unable to load performance</h1>
          <p className="mt-1 text-sm text-neutral-600">{error || "Vendor metrics are unavailable."}</p>
          <Button onClick={fetchData} size="sm" className="mt-4 btn-primary">
            <RefreshCw className="mr-2 h-4 w-4" /> Try again
          </Button>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-neutral-900">Vendor Performance</h1>
              <p className="mt-1 text-sm text-neutral-500">Monitor vendor activity, approvals, and marketplace coverage.</p>
            </div>
            <Button onClick={fetchData} variant="outline" size="sm">
              <RefreshCw className="mr-2 h-4 w-4" /> Refresh
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard label="Registered vendors" value={metrics.totalVendors} icon={<Users />} />
            <MetricCard label="Active stores" value={metrics.activeStores} icon={<Store />} />
            <MetricCard label="Approved vendors" value={metrics.approvedVendors} icon={<TrendingUp />} />
            <MetricCard label="Pending applications" value={metrics.pendingApplications} icon={<AlertCircle />} warning />
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <section className="rounded-lg border border-neutral-200 bg-white p-6">
              <h2 className="text-sm font-semibold text-neutral-900">Vendor coverage</h2>
              <p className="mt-1 text-xs text-neutral-500">Current vendor and store status distribution.</p>
              <div className="mt-6 space-y-5">
                <StatusRow label="Active stores" value={metrics.activeStores} total={metrics.totalVendors} color="bg-emerald-600" />
                <StatusRow label="Approved vendors" value={metrics.approvedVendors} total={metrics.totalVendors} color="bg-blue-600" />
                <StatusRow label="Pending applications" value={metrics.pendingApplications} total={metrics.totalVendors} color="bg-amber-500" />
                <StatusRow label="Suspended stores" value={metrics.suspendedStores} total={metrics.totalVendors} color="bg-red-500" />
              </div>
            </section>

            <section className="rounded-lg border border-neutral-200 bg-white p-6">
              <h2 className="text-sm font-semibold text-neutral-900">Application outcomes</h2>
              <p className="mt-1 text-xs text-neutral-500">Vendor verification queue summary.</p>
              <div className="mt-4 divide-y divide-neutral-100">
                <SummaryRow label="Approved applications" value={metrics.approvedVendors} />
                <SummaryRow label="Pending review" value={metrics.pendingApplications} warning />
                <SummaryRow label="Rejected applications" value={metrics.rejectedApplications} />
                <SummaryRow label="Suspended stores" value={metrics.suspendedStores} warning />
              </div>
            </section>
          </div>

          <section className="rounded-lg border border-neutral-200 bg-white p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-neutral-900">Vendor management actions</h2>
                <p className="mt-1 text-xs text-neutral-500">Continue with the most relevant vendor operations.</p>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <ActionLink href="/admin/vendors/applications" label="Review applications" detail={`${metrics.pendingApplications} pending`} />
              <ActionLink href="/admin/vendors?status=APPROVED" label="View approved vendors" detail={`${metrics.approvedVendors} approved`} />
              <ActionLink href="/admin/stores?status=SUSPENDED" label="Review suspended stores" detail={`${metrics.suspendedStores} suspended`} />
            </div>
          </section>
        </div>
      )}
    </>
  );
}

function MetricCard({ label, value, icon, warning }: { label: string; value: number; icon: React.ReactNode; warning?: boolean }) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-5">
      <div className={`mb-4 flex h-9 w-9 items-center justify-center rounded-md ${warning ? "bg-amber-50 text-amber-600" : "bg-primary-50 text-primary-700"}`}>
        {icon}
      </div>
      <p className="text-xs text-neutral-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-neutral-900">{formatCount(value)}</p>
    </div>
  );
}

function StatusRow({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const safeValue = safeCount(value);
  const safeTotal = safeCount(total);
  const percent = safeTotal > 0 ? Math.min(Math.round((safeValue / safeTotal) * 100), 100) : 0;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="text-neutral-600">{label}</span>
        <strong className="text-neutral-900">{formatCount(value)}</strong>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-neutral-100"><span className={`block h-full rounded-full ${color}`} style={{ width: `${percent}%` }} /></div>
      <p className="mt-1 text-[10px] text-neutral-400">{percent}% of registered vendors</p>
    </div>
  );
}

function SummaryRow({ label, value, warning }: { label: string; value: number; warning?: boolean }) {
  return <div className="flex items-center justify-between py-3 text-xs"><span className="text-neutral-600">{label}</span><strong className={warning ? "text-amber-600" : "text-neutral-900"}>{formatCount(value)}</strong></div>;
}

function ActionLink({ href, label, detail }: { href: string; label: string; detail: string }) {
  return <Link href={href} className="flex items-center justify-between rounded-md border border-neutral-200 px-4 py-3 text-xs text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"><span><strong className="block text-neutral-900">{label}</strong><small className="mt-1 block text-neutral-500">{detail}</small></span><ArrowRight className="h-4 w-4" /></Link>;
}
