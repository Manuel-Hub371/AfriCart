"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  Store,
  Package,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  ArrowRight,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminMetricsDTO } from "@/shared/types/admin";
import { apiFetch } from "@/lib/api/client";

export function AdminOverview() {
  const [metrics, setMetrics] = useState<AdminMetricsDTO | null>(null);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [dashRes, logsRes] = await Promise.all([
        apiFetch("/api/admin/dashboard"),
        apiFetch("/api/admin/audit-logs?limit=5"),
      ]);

      if (!dashRes.ok) {
        throw new Error("Failed to fetch dashboard metrics");
      }

      const dashData = await dashRes.json();
      setMetrics(dashData.metrics);

      if (logsRes.ok) {
        const logsData = await logsRes.json();
        setRecentLogs(logsData.logs || []);
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load admin metrics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-3">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-700 rounded-full animate-spin" />
        <p className="text-sm font-medium text-neutral-600">Loading dashboard...</p>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="max-w-lg mx-auto mt-12">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto" />
          <h3 className="text-lg font-semibold text-neutral-900">Failed to Load Dashboard</h3>
          <p className="text-sm text-neutral-600">{error || "Could not retrieve platform metrics."}</p>
          <Button onClick={fetchDashboardData} className="bg-primary-700 hover:bg-primary-800">
            <RefreshCw className="w-4 h-4 mr-2" /> Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Dashboard Overview</h1>
          <p className="text-sm text-neutral-600 mt-1">
            Real-time marketplace metrics and operational insights
          </p>
        </div>
        <Button
          onClick={fetchDashboardData}
          variant="outline"
          className="self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4 mr-2" /> Refresh
        </Button>
      </div>

      {/* Pending Applications Alert */}
      {metrics.pendingApplications > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-amber-900">
                {metrics.pendingApplications} Vendor {metrics.pendingApplications === 1 ? "Application" : "Applications"} Pending
              </h3>
              <p className="text-sm text-amber-700 mt-0.5">
                Awaiting review and verification
              </p>
            </div>
          </div>
          <Link href="/admin/vendors/applications">
            <Button className="bg-amber-600 hover:bg-amber-700 text-white shrink-0">
              Review Applications <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      )}

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-neutral-200 rounded-lg p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">Pending Applications</span>
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-700" />
            </div>
          </div>
          <p className="text-3xl font-bold text-neutral-900">{metrics.pendingApplications}</p>
          <Link href="/admin/vendors/applications" className="text-xs font-medium text-primary-700 hover:text-primary-800 mt-2 inline-flex items-center">
            Review now <ArrowRight className="w-3 h-3 ml-1" />
          </Link>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">Active Stores</span>
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Store className="w-5 h-5 text-blue-700" />
            </div>
          </div>
          <p className="text-3xl font-bold text-neutral-900">{metrics.activeStores}</p>
          <p className="text-xs text-neutral-600 mt-2">{metrics.approvedVendors} Approved Vendors</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">Total Users</span>
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Users className="w-5 h-5 text-purple-700" />
            </div>
          </div>
          <p className="text-3xl font-bold text-neutral-900">{metrics.totalUsers}</p>
          <p className="text-xs text-neutral-600 mt-2">{metrics.totalVendors} Vendor Accounts</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-5 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wide">Gross Revenue</span>
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-700" />
            </div>
          </div>
          <p className="text-3xl font-bold text-green-700">
            GH₵{metrics.totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-neutral-600 mt-2">{metrics.totalOrders} Total Orders</p>
        </div>
      </div>

      {/* Secondary Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <span className="text-xs font-semibold text-neutral-600">Rejected Apps</span>
          <p className="text-2xl font-bold text-red-600 mt-1">{metrics.rejectedApplications}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <span className="text-xs font-semibold text-neutral-600">Changes Requested</span>
          <p className="text-2xl font-bold text-amber-600 mt-1">{metrics.changesRequestedApplications}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <span className="text-xs font-semibold text-neutral-600">Suspended Stores</span>
          <p className="text-2xl font-bold text-neutral-700 mt-1">{metrics.suspendedStores}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-lg p-4">
          <span className="text-xs font-semibold text-neutral-600">Total Products</span>
          <p className="text-2xl font-bold text-blue-600 mt-1">{metrics.totalProducts}</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white border border-neutral-200 rounded-lg p-6">
        <div className="flex items-center justify-between border-b border-neutral-200 pb-4 mb-4">
          <div>
            <h3 className="text-base font-semibold text-neutral-900">Recent Admin Activity</h3>
            <p className="text-xs text-neutral-600 mt-0.5">Latest administrative actions and audit trail</p>
          </div>
          <Link href="/admin/audit-logs">
            <Button variant="ghost" className="text-primary-700 hover:text-primary-800 text-sm">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>

        {recentLogs.length > 0 ? (
          <div className="space-y-2">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex items-center justify-between p-3 rounded-md bg-neutral-50 border border-neutral-100 text-sm">
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded bg-primary-100 text-primary-700 font-medium text-xs">
                    {log.action}
                  </span>
                  <span className="font-medium text-neutral-900">{log.actor}</span>
                  <span className="text-neutral-400">→</span>
                  <span className="text-neutral-600">{log.targetResource}</span>
                </div>
                <span className="text-neutral-500 text-xs">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral-500 text-center py-8">No recent activity recorded.</p>
        )}
      </div>
    </div>
  );
}
